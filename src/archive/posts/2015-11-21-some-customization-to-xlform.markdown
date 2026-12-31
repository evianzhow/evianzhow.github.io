---
layout: post
description: "Two ways I customized XLForm for an iOS project, with a closer look at how cell configuration works during initialization."
title: Some customizations to XLForm
date: '2015-11-21 04:25:12'
permalink: "/some-customization-to-xlform/"
tags:
- machine-translated
---

[XLForm](https://github.com/xmartlabs/XLForm) is an open-source form component from [Xmartlabs](http://xmartlabs.com). Its core design resembles the way HTML forms are written. If you are unfamiliar with HTML forms, see [here](http://www.w3schools.com/html/html_forms.asp).

In typical web development, we define a form with `<form>` and its inputs with different `<input>` elements. This representation is intuitive and easy to change. iOS has no system control for a form UI, however, making form submission screens cumbersome to build. You have to handle many UITableView data source and delegate methods, sections, and rows. It is easy to get confused and end up with messy code, let alone change the form's appearance dynamically at runtime.

That is why a library like XLForm exists. To see how elegant it is, look at how the official demo recreates the iOS Calendar app's event creation form in fewer than 200 lines.

In one project using XLForm, I encountered some limitations in its design. A general-purpose framework is useful, but complex requirements can call for customization. I will share some of mine here in case you encounter the same needs.

1. Cell initialization stages

  Assuming you already have a basic understanding of XLForm, creating a form involves creating XLFormRowDescriptors. Three NSMutableDictionary properties on XLFormRowDescriptor configure cell state and behavior:

  XLFormRowDescriptor has these three dictionaries:

  1. cellConfig - This dictionary is enumerated and applied using KVC during `- (void)update`, called by `-(void)tableView:(UITableView *)tableView willDisplayCell:(UITableViewCell *)cell forRowAtIndexPath:(NSIndexPath *)indexPath`. It is therefore unsuitable for some control **configuration**.

  2. cellConfigAtConfigure - This dictionary is enumerated and applied during `- (void)config`, through `- (void)configureCellAtCreationTime` when `-(XLFormBaseCell *)cellForFormController:(XLFormViewController *)formController` initializes the cell. It is well suited to control configuration and is applied only once.

  3. cellConfigIfDisabled - This dictionary is enumerated and applied when initializing the row descriptor if the form is disabled.

  My project uses a control initialized with rowCount and columnCount, after which another property is set to lay out content in a particular row and column. If initialization parameters are put in cellConfigAtConfigure, dictionary enumeration order does not let us guarantee that rowCount and columnCount are set before the other property (unless the key paths happen to sort that way, as in the test case). The control may then display incorrectly. We cannot put these settings in `cellConfig` either, because `willDisplayCell` would overwrite the previously selected state. XLFormViewController's table view does not reuse cells, so reuse does not itself reset the configuration.

  We therefore added a configuration dictionary, cellConfigAfterConfigure, to a subclass of XLFormCheckboxRowDescriptor and overrode `- (void)configureCellAtCreationTime`. It first calls the superclass method (which is not exposed by the superclass, so we added access through a category), then enumerates and applies the dictionary. Finally, it calls `- (void)prefix_configure` if the cell implements it.

  This divides cell initialization into two stages to meet the requirements of our custom XLFormBaseCell.

2. Setting view controller properties with SelectorPush

  A row with rowType XLFormRowDescriptorTypeSelectorPush can open a view controller when tapped. The official demo illustrates this with a MapViewController. The form and the pushed controller exchange data through rowDescriptor.

  Sometimes we also want to set properties on the pushed controller, such as an NSString containing a hint. One solution is to subclass the controller and set the properties in its initializer. Another, following XLForm's cell initialization approach, is to add a viewControllerConfig dictionary to XLFormRowDescriptor and enumerate and apply it using KVC during the push.

  The second approach is more flexible. Its only drawback is that it requires modifying XLForm, since method swizzling cannot achieve the same effect. I recommend adding the library as a development pod.

These are the two customizations I currently use. The framework itself is general enough for most projects, but I shared these because the needs are fairly common. Different projects require different customizations; if these do not solve your problem, check the issues and pull requests on the official GitHub repository. Someone else's customization may help.
