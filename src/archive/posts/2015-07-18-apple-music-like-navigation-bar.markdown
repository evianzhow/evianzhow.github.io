---
layout: post
description: "A look at the navigation bar transition in Apple Music on iOS 8.4 and my experiment recreating the effect in a demo app."
title: Apple Music like Navigation Bar
date: '2015-07-18 12:32:25'
permalink: "/apple-music-like-navigation-bar/"
tags:
- ios
- apple-music
- navigation-bar
- machine-translated
---

**Thanks to MoZhouqi, this repository [KMNavigationBarTransition](https://github.com/MoZhouqi/KMNavigationBarTransition) provides a cleaner way to achieve this effect. This article is discontinued.**

In iOS 8.4, Apple redesigned the Music app and added Apple Music. Although I find using it in China frustrating, with a range of problems, there is still plenty worth studying about its UI.

While using it, I noticed a great effect, shown in this video.

YouTube:

<iframe width="420" height="315" src="https://www.youtube.com/embed/CasdrinpQL8" frameborder="0" allowfullscreen></iframe>

Unlike the usual navigation bar, it preserves a fade transition during a swipe back while keeping the two navigation bars' different styles.

If that description is hard to follow, let me illustrate with code.

Normally, to achieve a transparent effect, first set the navigation bar to translucent, then configure it as follows:

```
// in UINavigationController subclasses
[self.navigationBar setShadowImage:[UIImage new]];
[self.navigationBar setBackgroundImage:[UIImage new] forBarMetrics: UIBarMetricsDefault];
```

First, note the order in which these functions are called:

```
[self.navigationController pushViewController:animated:] (always success) 
|-> [newVC viewWillAppear] 
|-> [newVC viewDidAppear]

[self.navigationController popViewControllerAnimated] (fail or not)
|-> [oldVC viewWillAppear] 
|-> [oldVC viewDidAppear]
```

With the call order established, we can begin. In the second view controller's viewWillAppear, make the navigation bar transparent and set shadowImage to [UIImage new]. In the first view controller's viewDidAppear, restore its normal opaque appearance and set shadowImage back to nil.

With this approach, when pushViewController starts, the navigation bar abruptly becomes transparent and loses the thin shadow beneath it before the animation completes. When popViewController starts, it **abruptly** becomes opaque again and its bottom shadow reappears. This is jarring and not the effect we want users to see.

I started wondering how Apple did it. One thing seemed certain: Apple had not rewritten the navigation bar, but used the one provided by UIKit.

The most obvious hack was to keep the navigation bar transparent and add another UINavigationBar to the first view controller's view as a convincing stand-in. The general idea worked, but I encountered a few problems:

1. Setting backgroundImage also sets shadowImage automatically, which can sometimes cause unexpected behavior.

2. Since shadowImage was set to [UIImage new], restoring it to nil causes the navigation bar's titleLabel to jump upward, which is also unacceptable for the user experience.

In my case, the second, transparent view controller was opened through a router, so I could not be sure which screen pushed it. The solution therefore needed to be loosely coupled.

The navigation controller is a suitable place to handle this. Override pushViewController:animated: and popViewControllerAnimated: to insert a navigation bar automatically on the previous view controller during a push, and remove it when the pop **successfully completes**.

To avoid the titleLabel shift, I made the navigation bar transparent by setting the alpha of its private _backgroundView property.

That is the general approach. I will leave the implementation details out here, but you can find them on my [GitHub](https://github.com/Her0n/Apple-Music-Navigation-Bar). The demo was written rather hastily, so please leave a comment if you find problems.

The final result looks like this:

YouTube:

<iframe width="420" height="315" src="https://www.youtube.com/embed/wOKA09GDSXY" frameborder="0" allowfullscreen></iframe>

Now, how did Apple achieve it? We installed Reveal Loader on a jailbroken device to find out.

![Apple Music Navigation Bar](/archive/assets/apple-music-navigation-bar-inspection.webp)

Yes, it turns out Apple's developers use all kinds of hacks for design too! 😄
