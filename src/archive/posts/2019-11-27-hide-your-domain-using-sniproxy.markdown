---
layout: post
description: "Notes from 2019 on home NAS hosting, domain visibility during TLS handshakes and my experience running sniproxy in Docker."
title: Using sniproxy to Hide the Domain in SSL Handshakes from ISP Inspection
date: '2019-11-27 06:16:44'
permalink: "/hide-your-domain-using-sniproxy/"
tags:
- https
- isp
- shang-hai-dian-xin
- machine-translated
---

Recently, several forum users reported that their ISPs discovered services exposed from their home NAS devices, including HTTP management pages or WebDAV, disconnected them, and notified them to rectify the situation. Some replies attributed this to the users not using HTTPS, allowing the ISP to inspect their traffic. But is HTTPS foolproof? No. Even with HTTPS, the domain can leak during the SSL handshake, allowing the ISP to access a user's web service by domain name.

**Of course, how an ISP operates is a black box to us. It might capture packets to obtain the plaintext SNI in requests. To make this foolproof, you also need encrypted SNI.**

> Note that this tutorial does not apply if your ISP has not assigned you an Internet-accessible address. Use frp for port mapping instead.

* * *

Suppose the following:

> A user has a Synology NAS, with DSM's HTTPS connection on the default port 5001 and WebDAV's HTTPS connection on the default port 5006. The user also uses Synology's built-in DDNS service and has registered customname.synology.me.

> The user has set up port forwarding on the router (5001:5001 and 5006:5006), so the ports exposed to the Internet no longer include web services using plaintext HTTP.

At some point, the user's short-term traffic spikes because of BitTorrent or similar software, putting them on the ISP's watch list. The ISP scans the user's ports.

The scan finds ports 5001 and 5006 open on the router, with responses suggesting HTTPS.

The ISP uses `openssl s_client -connect x.x.x.x:5001` to inspect the HTTPS handshake:

<!--kg-card-begin: markdown-->

    …
    CONNECTED(00000003)
    depth=2 O = Digital Signature Trust Co., CN = DST Root CA X3
    verify return:1
    depth=1 C = US, O = Let's Encrypt, CN = Let's Encrypt Authority X3
    verify return:1
    depth=0 CN = customname.synology.me
    …

<!--kg-card-end: markdown-->

The ISP successfully opens the NAS management page at https://customname.synology.me:5001 and concludes that the user is operating an HTTP-type service in violation of its rules. Strike one, two, and three.

* * *

The key here is that **the ISP needs to learn your domain and be able to access the service using an IP address and port or domain and port**. For example, DSM's web server binds a single domain and certificate by default and sends the certificate during the SSL handshake, leaking the domain. We therefore want to **avoid giving the ISP our domain through HTTPS, and prevent it from successfully accessing the service when it scans our ports using sniproxy**.

Using [sniproxy](https://github.com/dlundquist/sniproxy), we can:

- Avoid exposing our domain information.
- Block HTTPS access by IP address and port without showing a certificate error page.
- Allow access only when the correct domain matches.

* * *

Here are the setup steps using my DS918+ as an example. The DS918+ supports Docker, so I will run sniproxy in Docker. If your NAS does not support Docker, you can run sniproxy another way, such as on a Raspberry Pi.

1. In DSM's Docker interface, search for the image _[austinchou0126/sniproxy](https://hub.docker.com/r/austinchou0126/sniproxy/)_.
2. Download the image and create a container. Under Port Settings, delete the entry for container port 80 and manually set an unused port, for example mapping 15001 to container port 443. Do not leave the default Auto setting, or Docker will assign a port automatically.
3. Under Environment, add _SNIPROXY\_LISTEN0\_PROTO=tls_, _SNIPROXY\_LISTEN0\_PORT=443_, _SNIPROXY\_LISTEN0\_FALLBACK=127.0.0.1:4443_ (choose any unreachable port to block HTTPS requests without a domain), _SNIPROXY\_TABLE0\_SRC0=customname.synology.me_ (your DDNS domain), and _SNIPROXY\_TABLE0\_DEST0=x.x.x.x:5001_ (your NAS IP and DSM port). See the README for more environment variables.
4. Create and run the container. You now have a sniproxy instance on port 15001 that forwards HTTPS requests for customname.synology.me to x.x.x.x:5001.
5. Test using openssl s_client: access by IP and port should return no certificate, while access with the domain should return the correct certificate. Compare `openssl s_client -connect x.x.x.x:5001` with `openssl s_client -connect x.x.x.x:5001 -servername customname.synology.me`.
6. Configure port forwarding on your router so ports previously mapped directly to the NAS are forwarded through sniproxy.
7. Repeat the steps for other HTTPS services, such as WebDAV.

> Traffic after configuration: Router[:5001] \<—\> Docker on NAS[:15001] \<—\> NAS[:5001]

Compared with a VPN or a tunnel into the local network, sniproxy has these advantages:

- You can continue using the same workflow without changing other settings, and it is compatible with nearly all applications.
- It is accessible from the public Internet.
- It does not require an intermediate server, so speed can reach the broadband connection's maximum upload speed.

* * *

Finally, if you continue to expose services to the Internet, I recommend these precautions:

- Enable two-step verification for NAS administration whenever possible.
- Disable ICMP responses on the edge router.
- Use HTTPS for every exposed web-type service.
- Use sniproxy to hide domain information during the SSL handshake.

The advantage of using the default port is that Synology apps only need the domain, without a custom port number. You can use a non-default port if you prefer.

If you found this article helpful, please star my project on [GitHub](https://www.github.com/EvianZhow/docker-sniproxy) and share it with anyone who needs it.

## Further reading

- [V2EX - Disguising home broadband HTTP services](https://www.v2ex.com/t/622336)
- [V2EX - Home web service detected and Shanghai Telecom broadband suspended](https://www.v2ex.com/t/608821#reply407)
- [V2EX - Survey of HTTPS users whose home web services were blocked by Shanghai Telecom](https://www.v2ex.com/t/622013#reply30)
