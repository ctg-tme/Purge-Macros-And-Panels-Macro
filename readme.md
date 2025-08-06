# Purge Macros And Panels Macro

This macro serves as an all in one tool to cleanup old customizations running on your Cisco RoomOS Device

## Features
- Disable or Delete 1 or more Macros
  - Choose whether or not to `Disable` the Macro and leave it on the system in a deactivated state or `Delete` them completely
  - Options for Full or Partial Macro Name Lookup
  - Options to provide Macro Name exceptions to protect important customizations
- Hide or Delete 1 or more UI Extension Panels
  - Choose whether or not to `Disable` the UserInterface Panel Extension and leave it on the system or `Delete` them completely
  - Options for Full or Partial PanelId Lookup
  - Options to provide PanelId exceptions to protect important customizations
- Notifications via Webex Messaging APIs
  - Be notified when a Job Starts, Stops or if an Error Occurs on a system if deploying in Bulk using tools like Ce-Deploy
- RoomOS Version Control
  - Specify a minimum RoomOS version this purging process should be allowed on
- Apply 1 or More RoomOS xConfigurations
  - Apply xConfigurations on the system prior to purging Macros and UI Extension Panels
    - Example: Remove the Legacy JoinZoom Macro in favor for the Built-In RoomOS supported solution introduced in RoomOS 11
    - Full Working Example for Removing Join Zoom Macro and Enabling the Built-In RoomOS RoomOS in Examples Folder
- Automatic Self Purging
  - The Purge Macros And Panels Macro will delete itself when complete
- Developer Mode
  - Test building template without needing to re-install this Macro

## Installation

> More Documentation to come