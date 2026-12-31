---
layout: post
description: "How I restored the Apache virtual hosts for GitLab and Phabricator on my Mac mini after upgrading to OS X Server 5."
title: Resolving Apache config problem after upgrading to OS X Server 5
date: '2015-09-17 10:19:29'
permalink: "/resolve-apache-config-problem-after-upgrading-to-os-x-server-5/"
tags:
- machine-translated
---

Today, alongside iOS 9, Apple released OS X Server 5.0. Despite its impressive [marketing](http://www.apple.com/osx/server/), OS X Server is not often used in production environments, for two reasons:

1. Its oversimplified configuration results in many nonstandard configuration files.
2. Many production servers run Linux distributions such as Debian, making relevant troubleshooting information difficult to find.

Despite those shortcomings, integration with OS X, update caching, and Xcode Server remain compelling. OS X Server 5 also adds local iCloud Drive caching, which can greatly reduce downloads of iCloud data across devices using the same account.

I run GitLab and Phabricator on a Mac mini, using OS X Server's built-in Apache as the HTTP server. Their Apache configuration files are stored in

`/Library/Server/Web/Config/apache2/other`

and `/Library/Server/Web/Config/apache2/httpd_server_app.conf` includes all the *.conf files there using IncludeOptional.

After the update, both sites unexpectedly became inaccessible: visiting either internal domain led to OS X Server's default introduction page. This appeared to be a configuration error or conflict caused by the upgrade.

I started by checking Apache's version. Finding no major version upgrade, I compared the directories before and after the update (thanks to Time Machine) and found new Proxy and ProxyServices folders under `/Library/Server/Web/Config`. Understanding their purpose was the key to solving the problem.

Before upgrading

![Before upgrading](/archive/assets/os-x-server-apache-before-upgrade.webp)

After upgrading

![After upgrading](/archive/assets/os-x-server-apache-after-upgrade.webp)

OS X Server integrates many services, such as Wiki and Xcode Server, nearly all of which have web pages. In OS X Server 5, Apple put these web apps behind reverse proxies, whose configuration files are stored in the Proxy folder. Because of the order in which the configuration files are processed, GitLab's existing binding to port 443 was handled after these apps and could no longer be reached.

The new approach is simple: add your site's configuration under `/Library/Server/Web/Config/apache2/sites`, bind the VirtualHost to a port on 127.0.0.1, and specify that port in ServerName. For example, my Phabricator configuration is named `0000_127.0.0.1_34580_ph.in.ald.io.conf`; it contains `<VirtualHost 127.0.0.1:34580>` and `ServerName your.internal.domain.name:34580`. If you use a port other than OS X Server's defaults, 34580 or 34543 (SSL), add a LISTEN directive for it in `virtual_host_global.conf`.

Putting it under `/Library/Server/Web/Config/apache2/others` should also work, because IncludeOptional is still present.

This should resolve the inaccessible sites after the OS X Server update.

I am also considering OS X Server best practices, such as whether to use [webapp.plist](http://apple.stackexchange.com/questions/179366/configure-yosemite-server-webapp-with-launchd) instead of traditional conf files. If you have suggestions, please share them.
