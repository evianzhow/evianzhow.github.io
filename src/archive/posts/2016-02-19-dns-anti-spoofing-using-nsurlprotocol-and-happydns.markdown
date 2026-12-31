---
layout: post
description: "Notes on an iOS demo that uses NSURLProtocol and HappyDNS to handle DNS spoofing while preserving HTTPS certificate checks."
title: DNS Anti-spoofing using NSURLProtocol and HappyDNS
date: '2016-02-19 16:00:54'
permalink: "/dns-anti-spoofing-using-nsurlprotocol-and-happydns/"
tags:
- secpolicycreatessl
- https
- dns
- ios
- happydns
- nsurlprotocol
- machine-translated
---

> Update 1, 2/26/2016: NSURLConnection is deprecated in iOS 9. For production use, you can replace the NSURLConnection implementation with NSURLSession. See [CustomHTTPProtocol](https://developer.apple.com/library/ios/samplecode/CustomHTTPProtocol/Listings/Read_Me_About_CustomHTTPProtocol_txt.html) for example code.

> Update 2, 2/26/2016: NSURLProtocol may cause unexpected crashes in some circumstances. This is unrelated to the NSURLProtocol implementation itself and may involve an internal system conflict. The cause is still under investigation.

While working on an iOS project recently, I encountered an IP address resolution problem with a server deployed on AWS. Many users reported error -1003, *NSURLErrorCannotFindHost*, on both cellular and Wi-Fi connections.

The server's DNS was handled by Amazon Route 53. Searching for relevant terms, I found other developers with a similar [problem](https://github.com/aws/aws-sdk-ios/issues/167). Suspecting Route 53's availability in China, I decided to address the problem on the client side.

The basic solution is simple: access the server by IP address instead of domain name.

While using Qiniu's [Objective-C SDK](https://github.com/qiniu/objc-sdk), I noticed that it depends on an interesting library called [HappyDNS](https://github.com/qiniu/happy-dns-objc), a DNS resolver. Presumably Qiniu encountered a similar problem when creating it.

We can therefore embed a DNS resolver in the app; the remaining task is to make the app access our server by IP address. In a useful [discussion](https://github.com/qiniu/happy-dns-objc/issues/1) about using HappyDNS to address incorrect or hijacked DNS resolution, its author recommends using NSURLProtocol to convert the domain in an NSURLRequest to an IP address.

If you are unfamiliar with NSURLProtocol (*quite understandable, as it is an obscure abstract class!*), Ray Wenderlich's [NSURLProtocol Tutorial](http://www.raywenderlich.com/59982/nsurlprotocol-tutorial) provides an overview of what it does and its basic structure.

The tutorial's demo shows how to intercept and modify network request objects. I tried it and initially thought it solved the problem. But if it were that simple, there would be no need for this article.

If your server is accessed only over HTTP, you can skip the rest: follow the tutorial and use

```objc
[newRequest setValue:originRequest.URL.host forHTTPHeaderField:@"Host"];
```
to set the HTTP Host header to the original address.

However,

**if your server API uses HTTPS, changing the URL causes SSL validation to fail.**

During an [HTTPS request](http://www.ruanyifeng.com/blog/2014/02/ssl_tls.html), a session key is negotiated.

<img src="http://image.beekka.com/blog/2014/bg2014092002.png" />
Image from [Illustrating the SSL/TLS Protocol](http://image.beekka.com/blog/2014/bg2014092002.png).

Suppose we access https://www.google.com/api and Google sends a certificate for *.google.com: validation succeeds. But if our NSURLProtocol subclass changes the request URL to https://216.58.221.36/api, the server on port 443 still returns a certificate for *.google.com. Validation now fails. You can test this in a browser and observe the certificate hostname mismatch.

![Google SSL Mismatch](/archive/assets/google-certificate-hostname-mismatch.webp)

Apple's [Technical Note TN2232](https://developer.apple.com/library/ios/technotes/tn2232/\_index.html#//apple_ref/doc/uid/DTS40012884-CH1-SECSERVERNAME) recommends against ignoring the error by disabling server trust evaluation, which greatly reduces HTTPS security. Instead, it recommends using Security framework functions in the NSURLProtocol delegate to supply the correct SSL hostname.

After consulting several sources, I arrived at this general approach:

  1. Override the NSURLProtocol subclass's NSURLConnectionDelegate method `- (void)connection:(NSURLConnection *)connection willSendRequestForAuthenticationChallenge:(NSURLAuthenticationChallenge *)challenge`.
  2. Obtain the server trust object from the context and evaluate it. If valid, create the corresponding credential object and continue the connection.
  3. If trust is invalid but recoverable (`kSecTrustResultRecoverableTrustFailure`), use `SecPolicyCreateSSL` to create a new policy, apply it to the trust object, and retry step 2.

With the approach clear, the solution became easier, though I encountered a few implementation issues:

1. Validation still fails after calling SecPolicyCreateSSL.

  According to [this Stack Overflow answer](http://stackoverflow.com/questions/23786259/overriding-tls-server-validation-hostname-doesnt-seem-to-be-working), the function's hostname should be the name the client uses to validate the leaf certificate. When an IP address replaces the domain in the request, the original hostname is the IP address; pass the replaced domain as the parameter instead.

2. The kCFStreamErrorDomainSSL, -9802 error.

  This is not caused by an error in the NSURLProtocol implementation, but by iOS App Transport Security not supporting the server's encryption methods. Add a supported method or enable `NSAllowsArbitraryLoads` in Info.plist.

The relevant code follows:

```objc
- (void)connection:(NSURLConnection *)connection willSendRequestForAuthenticationChallenge:(NSURLAuthenticationChallenge *)challenge
{
    SecTrustRef trust = challenge.protectionSpace.serverTrust;
    SecTrustResultType result;
    NSURLCredential *cred;

    OSStatus status = SecTrustEvaluate(trust, &result);

    NSInteger retryCount = 1;
    NSInteger retainCount = 0;

    while (status == errSecSuccess && retryCount >= 0) {
        if (result == kSecTrustResultProceed || result == kSecTrustResultUnspecified) {
            cred = [NSURLCredential credentialForTrust:trust];
            retainCount > 0 ? CFRelease(trust) : nil;
            [challenge.sender useCredential:cred forAuthenticationChallenge:challenge];
            return;
        } else if (result == kSecTrustResultRecoverableTrustFailure) {
            retryCount--;

            CFIndex numCerts = SecTrustGetCertificateCount(trust);
            NSMutableArray *certs = [NSMutableArray arrayWithCapacity:numCerts];
            for (CFIndex idx = 0; idx < numCerts; ++idx) {
                SecCertificateRef cert = SecTrustGetCertificateAtIndex(trust, idx);
                [certs addObject:CFBridgingRelease(cert)];
            }

            SecPolicyRef policy = SecPolicyCreateSSL(true, (__bridge CFStringRef)originalHostname);
            OSStatus err = SecTrustCreateWithCertificates((__bridge CFTypeRef _Nonnull)(certs), policy, &trust);
            retainCount++;
            CFRelease(policy);

            [certs removeAllObjects];
            certs = nil;

            if (err != noErr) {
                NSLog(@"Error creating trust: %d", err);
                break;
            }
            status = SecTrustEvaluate(trust, &result);
        }
    }

    [challenge.sender cancelAuthenticationChallenge:challenge];
}
```
The complete demo project is on [GitHub](https://github.com/Her0n/DNS-Anti-Spoofing-Example), including HappyDNS usage.

If anything is unclear, feel free to leave a comment.

#### References

- http://oncenote.com/2014/10/21/Security-1-HTTPS/
- http://www.ruanyifeng.com/blog/2014/02/ssl_tls.html
- https://developer.apple.com/library/ios/technotes/tn2232/\_index.html#//apple_ref/doc/uid/DTS40012884-CH1-SECSERVERNAME
- http://lists.apple.com/archives/cocoa-dev/2013/May/msg00354.html
- https://github.com/AFNetworking/AFNetworking/issues/1157
- http://stackoverflow.com/questions/23786259/overriding-tls-server-validation-hostname-doesnt-seem-to-be-working
- http://stackoverflow.com/questions/30778579/kcfstreamerrordomainssl-9802-when-connecting-to-a-server-by-ip-address-through
