/********************************************************
Copyright (c) 2025 Cisco and/or its affiliates.
This software is licensed to you under the terms of the Cisco Sample
Code License, Version 1.1 (the "License"). You may obtain a copy of the
License at
               https://developer.cisco.com/docs/licenses
All use of the material herein must be in accordance with the terms of
the License. All rights not expressly granted by the License are
reserved. Unless required by applicable law or agreed to separately in
writing, software distributed under the License is distributed on an "AS
IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express
or implied.
*********************************************************

 * Author(s):               Robert(Bobby) McGonigle Jr
 *                          Technical Marketing Engineer
 *                          Cisco Systems Inc.
 * 
 * Released: July 31, 2025
 * Last Update: August 6, 2025
 * 
 * Version: 1.0.0
 * 
 * Developed on RoomOs 11.31.X.X
 *
 * RoomOs Ready: Yes
 *
 * MTR Ready: Not Tested (Strong Maybe 😅)
 * 
 * Description: 
 * 
 *    - Deletes/Disables Macros and/or UI Extension Panels
 *    - Has options to apply configs, check the minimum RoomOS version and for partial macro/panelId name strings
 *    - NOTE: This permanently remove macros from your system, as that's it's intended use.
 *            Please backup any necessary files before use and test in a controlled environment before implementing in full
*/

import xapi from 'xapi';

const config = {
  /** Acknowledge use of this macro before running
   * Understand this macro can delete macros based on the configuration set below
   * Backup files as needed before using this macro
   */
  UserAgreement: {
    Accept: false,
    License: 'https://developer.cisco.com/docs/licenses',
    Description: 'This macro permanently deletes files on your codec, you must explicitly Accept this before use. Please reference the Cisco Sample license and back up any files as needed before use.'
  },
  /**Apply Config changes to the Codec
  */
  ApplyConfigs: {
    Mode: true,
    /**Define what should happen to macros once found
       * @value `strict` The xConfig must exist on the endpoint, else the solution will error and stop
       * @value `soft` xConfigs will be applied as a Best Effort. Missing xConfigs will be logged and added to the JobCompleted report, but the solution will continue without error
      */
    Action: 'soft',
    /** Provide the Shell Path and Value for any configs you want to set prior to purge Macros and Extension Panels
      * @type Array
    */
    Paths: [
      'xConfiguration UserInterface Features Call JoinZoom: Auto',
      'xConfiguration Zoom DefaultDomain: zoomcrc.com',
      'xConfiguration Zoom EnhancedCallControls: Enabled',
      'xConfiguration Zoom DialStringOptions: 504309308'
    ]
  },
  /**Used to check a dependency on the RoomOS software version */
  ValidateRoomOSVersion: {
    /** Enables RoomOS Validation. If the system is below the minimum, then the solution will not execute
     * @type boolean
     * @see config.ValidateRoomOSVersion.Minimum
     */
    Mode: true,
    /**The Minimum RoomOS Version, must be formatted as X.X.X.X Where X is the version number. Ex: 11.21.4.3
     * @type String
     */
    Minimum: '11.5.1.0'
  },
  /**Setup Webex Notifications to learn when the job completes/errors*/
  WebexNotifications: {
    Mode: false,          // If true, enables Webex Messaging using the provided BotToken, Users and SpaceIds
    BotToken: '',         // Add a Webex bot token to enable Webex Notifications to users or spaces
    Users: [],            // Add a user by their email. They must have a Webex Account with messaging enabled. Add as many users as necessary. Format: ['example@example.com', 'example_2@example.com']
    SpaceIds: [],         // Add a user by their email. The bot used must be apart of the space before use. Add as many Space IDs as necessary. Format: ['SpaceID_1', 'SpaceID_2']
    Messages: {
      Errors: true,       // Sends any Errors reported to the target users and spaces
      JobStarted: true,   // Sends message when this macro initializes
      JobCompleted: true  // Sends message when this macro completes
    }
  },
  Macro: {
    /**Macro.Targets are any macros you want to purge from the codec*/
    Targets: {
      /**Define what should happen to macros once found
       * @value `delete` Disables and Deletes the macro found on the codec. This can not be undone
       * @value `disable` Disables the macro found on the codec.
      */
      Action: 'delete',
      /**Provide the full name of macros you want to purge
       * @type Array
      */
      Full: [
        //'myMacrosFullName',
      ],
      /**Provide a partial name of macros you want to purge. This will check macro names that include this string
       * @type Array
      */
      Partial: [
        'JoinZoom',
        'JoinZoom_',
        'JoinZoom_Config',
        'JoinZoom_Security'
      ]
    },
    /**Macro.Exceptions are any macros you want to protect on the codec. This takes priority over Macro.Targets*/
    Exceptions: {
      /**Provide the full name of macros you want to protect
       * @type Array
      */
      Full: [
        //'myMacrosFullName'
      ],
      /**Provide a partial name of macros you want to protect. This will check macro names that include this string
       * @type Array
      */
      Partial: [
        'Mute'
      ]
    }
  },
  Extension_Panels: {
    /**Extension_Panels.Targets are any UI Extension Panels you want to purge from the codec*/
    Targets: {
      /**Define what should happen to UI Panels once found
       * @value `delete` Deletes the panel found on the codec. This can not be undone
       * @value `disable` Sets the visibility of the panel to hidden on the codec.
      */
      Action: 'delete',
      /**Provide the full PanelId you want to purge
       * @type Array
      */
      Full: [
        // 'myPanelIdsFullString', 
      ],
      /**Provide a partial PanelId you want to purge. This will check PanelIds that include this string
       * @type Array
      */
      Partial: [
        'joinZoom',
        'jzoomTools',
        'zoomTools'
      ]
    },
    /**Extension_Panels.Exceptions are any UI Extension Panels you want to protect on the codec. This takes priority over Extension_Panels.Targets*/
    Exceptions: {
      /**Provide the full name of PanelIds you want to protect
       * @type Array
      */
      Full: [
        // 'myPanelIdsFullString',
      ],
      /**Provide a partial name of PanelIds you want to protect. This will check PanelIds that include this string
       * @type Array
      */
      Partial: [
        'Mute'
      ]
    }
  },
  /** Used by the Macro Developer
   * 
   * Leaving this as true may impact deployment. DevMode is meant to build and develop with, not for normal deployment
   * @type boolean
   */
  DevMode: false
}

//-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_\\

//------[ DO NOT EDIT BELOW THIS LINE ]-------\\

//-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_-_\\

/** Collects information to send as a final report if Webex Notifications are enabled
 * 
 * Will provide the found and purges Macros and Panels on the system
 */
let report = { Macros: {}, Extension_Panels: {} };

const thisMacro = _main_macro_name()

/** A functional delay for asynchronous processes
 * 
 * @param {Integer} ms The time in milliseconds you want to add a delay for
 * 
 * @promise
 */
function delay(ms) { return new Promise(resolve => resolve(ms)) };

/**
 * Identifies macros that are targeted for removal and are not protected by exceptions.
 *
 * @param {string[]} allMacroNames - An array of all macro names currently on the codec.
 * @returns {string[]} An array of macro names to be deleted or disabled.
 */
function getMacrosToProcess(allMacroNames) {
  const potentialTargets = new Set();
  const protectedItems = new Set();

  for (const macroName of allMacroNames) {
    // Check for full name matches in exceptions
    if (config.Macro.Targets.Full.includes(macroName)) {
      potentialTargets.add(macroName);
    }
    // Check for partial name matches in exceptions
    if (config.Macro.Targets.Partial.some(partialException => macroName.includes(partialException))) {
      potentialTargets.add(macroName);
    }
  }

  // Determine protected items based on Full and Partial exceptions
  for (const macroName of allMacroNames) {
    // Check for full name matches in exceptions
    if (config.Macro.Exceptions.Full.includes(macroName)) {
      protectedItems.add(macroName);
    }
    // Check for partial name matches in exceptions
    if (config.Macro.Exceptions.Partial.some(partialException => macroName.includes(partialException))) {
      protectedItems.add(macroName);
    }
    // Check for this Purging Macro
    if (macroName == thisMacro) {
      protectedItems.add(macroName);
    }
  }

  // Filter out protected items from the potential targets
  const finalItemsToProcess = Array.from(potentialTargets).filter(macro => !protectedItems.has(macro));

  return finalItemsToProcess ?? [];
}

/**
 * Identifies UI Extension Panels that are targeted for removal and are not protected by exceptions.
 *
 * @param {string[]} allPanelIds - An array of all UI Extension Panel IDs currently on the codec.
 * @returns {string[]} An array of panel IDs to be deleted or hidden.
 */
function getExtensionPanelsToProcess(allPanelIds) {
  const potentialTargets = new Set();
  const protectedItems = new Set();

  // Determine potential targets based on Full and Partial matches
  for (const panelId of allPanelIds) {
    // Check for full ID matches in targets
    if (config.Extension_Panels.Targets.Full.includes(panelId)) {
      potentialTargets.add(panelId);
    }
    // Check for partial ID matches in targets
    if (config.Extension_Panels.Targets.Partial.some(partialTarget => panelId.includes(partialTarget))) {
      potentialTargets.add(panelId);
    }
  }

  // Determine protected items based on Full and Partial exceptions
  for (const panelId of allPanelIds) {
    // Check for full ID matches in exceptions
    if (config.Extension_Panels.Exceptions.Full.includes(panelId)) {
      protectedItems.add(panelId);
    }
    // Check for partial ID matches in exceptions
    if (config.Extension_Panels.Exceptions.Partial.some(partialException => panelId.includes(partialException))) {
      protectedItems.add(panelId);
    }
  }

  // Filter out protected items from the potential targets
  const finalItemsToProcess = Array.from(potentialTargets).filter(panel => !protectedItems.has(panel));

  return finalItemsToProcess ?? [];
}

/** Retreives macros on the system, checks for targets and partials, then disables/deletes those macros
 * 
 * @see getMacrosToProcess()
 * @async
 */
async function purgeMacros() {
  const macroDetails = (await xapi.Command.Macros.Macro.Get()).Macro;
  let fullMacroList = [];

  macroDetails.forEach(mac => fullMacroList.push(mac.Name));

  const targetMacros = getMacrosToProcess(fullMacroList);

  report.Macros.Total = targetMacros.length;
  report.Macros.Action = config.Macro.Targets.Action;
  report.Macros.List = targetMacros;

  for (let mac of targetMacros) {
    if (!config.DevMode) {
      switch (config.Macro.Targets.Action.toLowerCase()) {
        case 'delete':
          await xapi.Command.Macros.Macro.Deactivate({ Name: mac });
          await xapi.Command.Macros.Macro.Remove({ Name: mac });
          break;
        case 'disable':
          await xapi.Command.Macros.Macro.Deactivate({ Name: mac });
        default:
          break;
      }
    }
    console.info(`Macro [${mac}] has been ${config.Macro.Targets.Action.toLowerCase() == 'delete' ? 'disabled and deleted' : 'deleted'} on this codec`);
  }
}

/** Retreives Extension PanelIds on the system, checks for targets and partials in the config, then hides/deletes those Panels
 * 
 * @see getExtensionPanelsToProcess()
 * @async
 */
async function purgePanelIds() {
  const extensionDetails = (await xapi.Command.UserInterface.Extensions.List()).Extensions.Panel;

  let fullPanelIdList = [];

  extensionDetails.forEach(panel => fullPanelIdList.push(panel.PanelId));

  const targetPanels = getExtensionPanelsToProcess(fullPanelIdList);

  report.Extension_Panels.Total = targetPanels.length;
  report.Extension_Panels.Action = config.Macro.Targets.Action;
  report.Extension_Panels.List = targetPanels;

  for (let panel of targetPanels) {
    if (!config.DevMode) {
      switch (config.Extension_Panels.Targets.Action.toLowerCase()) {
        case 'delete':
          await xapi.Command.UserInterface.Extensions.Panel.Remove({ PanelId: panel });
          break;
        case 'disable':
        default:
          await xapi.Command.UserInterface.Extensions.Panel.Update({ PanelId: panel, Location: 'Hidden' });
          break;
      }
    }
    console.info(`PanelId [${panel}] has been ${config.Macro.Targets.Action.toLowerCase() == 'delete' ? 'disabled and deleted' : 'deleted'} on this codec`);
  }
}

/** Parse ApplyConfigs Shell Values and executes as Javascript
 * 
 * Validates path before executing to ensure it's a valid config before attempting to execute
 */
async function setConfigs() {

  report.AppliedConfigs = config.ApplyConfigs.Paths;

  if (!config.ApplyConfigs.Mode) {
    console.info(`config.ApplyConfigs.Mode is disables, skipping`);
    return
  };

  if (config.ApplyConfigs.Action.toLowerCase() == 'soft') {
    report.AppliedConfigs.FailedConfigs = [];
  }

  /** known supported variations of xConfiguration to check for*/
  const allowedConfigBranchStrings = ['xconfig', 'xconfiguration', 'config', 'configuration'];

  for (let conf of config.ApplyConfigs.Paths) {
    if (!conf.includes(':')) {
      let err = { Context: 'No Value assigned to path, unable to process', BadPath: conf };
      if (config.ApplyConfigs.Action.toLowerCase() == 'soft') {
        console.warn(err)
        report.AppliedConfigs.FailedConfigs.push({ Path: conf, Cause: err.Context });
        continue;
      } else {
        throw new Error(err)
      }
    }
    const parseAPI = conf.split(':');
    let value = parseAPI[1].trim().replace(/\"/gm, '');
    let path = parseAPI[0].replace(/\s+/gm, ' ').split(' ');
    path = path.map(item => item.trim());

    if (allowedConfigBranchStrings.includes(path[0].toLowerCase())) {
      let testPath = path;
      testPath[0] = 'Configuration';
      testPath = testPath.join(' ')
      try {
        const checkConfigPath = await xapi.doc(testPath);
        if (checkConfigPath) {
          path.shift();
          try {
            const setConfig = await xapi.Config[path].set(value);
            console.log({ Message: `xAPI Config Set`, Path: path, Value: value, Status: setConfig });
          } catch (e) {
            let err = { Context: 'Failed to set xAPI Config', Path: path, Value: value, Error: e }
            if (config.ApplyConfigs.Action.toLowerCase() == 'soft') {
              console.warn(err)
              report.AppliedConfigs.FailedConfigs.push({ Path: path.join(' '), Cause: err.Context, Error: e.message });
            } else {
              throw new Error(err)
            }
          }
        }
      } catch (e) {
        let err = { Context: 'Unknown error occurred when validating xConfig Path', Path: path, Value: value, Error: e }
        if (e.message == 'No match on Path argument') {
          err.Context = `xAPI Path not available for this product`;
        }
        if (config.ApplyConfigs.Action.toLowerCase() == 'soft') {
          console.warn(err)
          report.AppliedConfigs.FailedConfigs.push({ Path: path.join(' '), Cause: err.Context, Error: e.message });
        } else {
          throw new Error(err)
        }
      }
    } else {
      let err = { Context: 'Only xConfigurations allowed in config.ApplyConfigs.Paths', BadPath: path.join(' ') };
      if (config.ApplyConfigs.Action.toLowerCase() == 'soft') {
        console.warn(err)
        report.AppliedConfigs.FailedConfigs.push({ Path: path.join(' '), Cause: err.Context });
      } else {
        throw new Error(err)
      }
    }
  }
  if (report.AppliedConfigs.FailedConfigs && report.AppliedConfigs.FailedConfigs.length < 1) {
    delete report.AppliedConfigs.FailedConfigs
  }
}


/** Suite of Classes to handle Webex Messaging */
const WebexMessage = {
  User: class {
    constructor(BotToken, ...userEmail_Array) {
      this.Params = {
        Url: 'https://webexapis.com/v1/messages',
        Header: ['Content-Type: application/json', 'Authorization: Bearer ' + BotToken,],
        AllowInsecureHTTPS: 'True'
      }
      this.group = userEmail_Array.toString().split(',')
      xapi.Config.HttpClient.Mode.set('On')
      xapi.Config.HttpClient.AllowInsecureHTTPS.set('True')
      console.warn({ '⚠ Warning ⚠': `The HTTPClient has been enabled by instantiating an object with the GMM.Message.Webex.User class found in the ${thisMacro} macro` })
      console.warn({ '⚠ Warning ⚠': `Be sure to securely store your bot token. It is POOR PRACTICE to store any authentication tokens within a Macro` })
    }
    body(message) {
      this.message = `- - -\n# Message:\n${message}`
      return this
    }
    formattedBody(title = 'Title', subtitle = 'Subtitle', body = 'Message Body', data = '', footer = '') {
      this.message = `- - -\n- - -\n# ${title}\n### ${subtitle}\n **----------------------------------** \n${body}\n${data == '' ? '' : `\`\`\`JSON\n${data}\n\`\`\`\n`}${footer = '' ? '' : `_${footer}_`}\n`
      return this
    }
    async post() {
      const deviceSerial = await xapi.Status.SystemUnit.Hardware.Module.SerialNumber.get()
      const name = await xapi.Status.UserInterface.ContactInfo.Name.get()
      const ip = await xapi.Status.Network[1].IPv4.Address.get().catch(async e => {
        console.debug(e)
        const IPv6 = await xapi.Status.Network[1].IPv6.Address.get()
        return IPv6
      })
      var groupError = []
      for (let i = 0; i < this.group.length; i++) {
        try {
          const body = {
            "toPersonEmail": this.group[i],
            "markdown": this.message + `\n **---------------------------------------** \n **[ Device Info ]-------------------------** \n DisplayName: ${name}\nSerial: ${deviceSerial}\nAddress: [${ip}](https://${ip}/)\nTimestamp: ${new Date()}\nMacro(App): ${thisMacro}`
          }
          const request = await xapi.Command.HttpClient.Post(this.Params, JSON.stringify(body))
          console.debug({ Message: `Message sent to [${this.group[i]}] on the Webex App`, Message: this.message, Response: `${request.StatusCode}:${request.status}` })
        } catch (e) {
          e['GMM_Context'] = {
            Destination: this.group[i],
            Message: 'Failed to send message to Webex User',
            PossibleSolution: 'Invite this user to Webex or else this bot can not send messages to this user'
          }
          groupError.push(e)
        }
      }
      if (groupError.length > 0) {
        throw groupError
      }
    }
  },
  Room: class {
    constructor(BotToken, ...roomId_Array) {
      this.Params = {
        Url: 'https://webexapis.com/v1/messages',
        Header: ['Content-Type: application/json', 'Authorization: Bearer ' + BotToken,],
        AllowInsecureHTTPS: 'True'
      }
      this.group = roomId_Array.toString().split(',')
      console.debug({ '⚠ Warning ⚠': `The HTTPClient has been enabled by instantiating an object with the GMM.Message.Webex.Room class found in the ${thisMacro} macro` })
      console.debug({ '⚠ Warning ⚠': `Be sure to securely store your bot token. It is POOR PRACTICE to store any authentication tokens within a Macro` })
    }
    body(message) {
      this.message = `- - -\n# Message:\n${message}`
      return this
    }
    formattedBody(title = 'Title', subtitle = 'Subtitle', body = 'Message Body', data = '', footer = '') {
      this.message = `- - -\n- - -\n# ${title}\n### ${subtitle}\n **----------------------------------** \n${body}\n${data == '' ? '' : `\`\`\`\n${data}\n\`\`\`\n`}${footer = '' ? '' : `_${footer}_`}\n`
      return this
    }
    async post() {
      const deviceSerial = await xapi.Status.SystemUnit.Hardware.Module.SerialNumber.get()
      const name = await xapi.Status.UserInterface.ContactInfo.Name.get()
      const ip = await xapi.Status.Network[1].IPv4.Address.get().catch(async e => {
        console.debug(e)
        const IPv6 = await xapi.Status.Network[1].IPv6.Address.get()
        return IPv6
      })
      var groupError = []
      for (let i = 0; i < this.group.length; i++) {
        try {
          const body = {
            "roomId": this.group[i],
            "markdown": this.message + `\n **---------------------------------------** \n **[ Device Info ]-------------------------** \n DisplayName: ${name}\nSerial: ${deviceSerial}\nAddress: [${ip}](https://${ip}/)\nTimestamp: ${new Date()}\nMacro(App): ${thisMacro}`
          }
          const request = await xapi.Command.HttpClient.Post(this.Params, JSON.stringify(body))
          console.debug({ Message: `Message sent to [${this.group[i]}] on the Webex App`, Message: this.message, Response: `${request.StatusCode}:${request.status}` })
        } catch (e) {
          e['GMM_Context'] = {
            Destination: this.group[i],
            Message: 'Failed to send message to Webex Room',
            PossibleSolution: 'Invite this bot to that Webex Room Destination, or else it can not send messages to the room'
          }
          groupError.push(e)
        }
      }
      if (groupError.length > 0) {
        throw groupError
      }
    }
  }
}

/** Sends message to User or Rooms on Webex
 * 
 * Defaults to no message sent if not configured properly in the Macro
 * 
 * Appends Device information at the bottom of the message
 * 
 * @see prepNotifications()
 * 
 * @param {String} title The title of the Webex Message
 * @param {String} subtitle The subtitle of the Webex Message
 * @param {String} body A body of content, sent as text
 * @param {String} data A body of content wrapped in a code block marked as JSON
 * @param {String} footer The footer to the Webex Message
 */
let sendWebexMessage = async function () {
  if (!config.WebexNotifications.Mode) return;
  console.warning({ Warning: 'Webex Messaging not fully configured' });
}

/** Object to instantiate Webex Messages to Users
 * @see prepNotifications()
 * @see sendWebexMessage()
*/
let messageUsers;

/** Object to instantiate Webex Messages to Rooms
 * @see prepNotifications()
 * @see sendWebexMessage()
*/
let messageRooms;

async function prepNotifications() {
  if (!config.WebexNotifications.Mode) return;
  if (config.WebexNotifications.BotToken && config.WebexNotifications.BotToken != '') {
    if (config.WebexNotifications.Users.length < 1 && config.WebexNotifications.SpaceIds < 1) {
      console.warning({ Warning: 'Unable to prep Webex Messaging, no Users or SpaceIds were provided' })
      return;
    }
    if (config.WebexNotifications.Users.length > 0) {
      messageUsers = new WebexMessage.User(config.WebexNotifications.BotToken, config.WebexNotifications.Users);
    }
    if (config.WebexNotifications.SpaceIds.length > 0) {
      messageRooms = new WebexMessage.Room(config.WebexNotifications.BotToken, config.WebexNotifications.SpaceIds);
    }

    sendWebexMessage = async function (title = 'Title', subtitle = 'Subtitle', body = 'Message Body', data = '', footer = '') {
      if (messageUsers) {
        await messageUsers.formattedBody(title, subtitle, body, data, footer).post()
      }
      if (messageRooms) {
        await messageRooms.formattedBody(title, subtitle, body, data, footer).post()
      }
    }
    return;
  }
  return;
}

/**Handles Errors in the script
 * 
 * Can send message to Webex if Configured
 * 
 * @param {String} error The error reported by the Macro
 * @param {String} cause Details as to the cause if available
 */
async function handleError(error, cause) {
  const err = { Cause: cause, Error: error, Action: `This macro requires attention and will disable itself immediately` };
  console.error(err);
  if (config.WebexNotifications.Messages.Errors) {
    sendWebexMessage('Macro/UI Purge Error Detected', `An error occurred on this device when running Macro: [${thisMacro}]`, `\`\`\`json\n\n${JSON.stringify(err, null, 2)}\n\n\`\`\`\n`)
  }
  if (!config.DevMode) {
    disableSelf();
  }
}

/** Disables this Macro when appropriate
 * 
 * This may fire on an unresolvable error or when the job completes
 * 
 * @param {String} mode If set to `disable` (default), deactivates this macro and resets the runtime. If set to `delete`, deactivates, removes and resets the runtime
 */
async function disableSelf(mode = 'disable') {
  if (!config.DevMode) {
    await delay(500);
    await xapi.Command.Macros.Macro.Deactivate({ Name: thisMacro });
    if (mode.toLowerCase() == 'delete') {
      await xapi.Command.Macros.Macro.Remove({ Name: thisMacro });
    }
    await delay(500);
    await xapi.Command.Macros.Runtime.Restart();
  } else {
    console.debug({ Debug: 'DevMode enabled, disableSelf function did not execute' })
  }
}

/** Used to validate the RoomOS version of the device
 * 
 * @param {String} minimumOs 
 * @returns 
 */
async function Validate_RoomOS_Version(minimumOs) {
  const reg = /^\D*(?<MAJOR>\d*)\.(?<MINOR>\d*)\.(?<EXTRAVERSION>\d*)\.(?<BUILDID>\d*).*$/i;
  const minOs = minimumOs;
  const os = await xapi.Status.SystemUnit.Software.Version.get();
  const x = (reg.exec(os)).groups;
  const y = (reg.exec(minOs)).groups;
  if (parseInt(x.MAJOR) > parseInt(y.MAJOR)) return true;
  if (parseInt(x.MAJOR) < parseInt(y.MAJOR)) return false;
  if (parseInt(x.MINOR) > parseInt(y.MINOR)) return true;
  if (parseInt(x.MINOR) < parseInt(y.MINOR)) return false;
  if (parseInt(x.EXTRAVERSION) > parseInt(y.EXTRAVERSION)) return true;
  if (parseInt(x.EXTRAVERSION) < parseInt(y.EXTRAVERSION)) return false;
  if (parseInt(x.BUILDID) > parseInt(y.BUILDID)) return true;
  if (parseInt(x.BUILDID) < parseInt(y.BUILDID)) return false;
  return false;
}

/** Initialized the script*/
async function init() {
  if (!config.UserAgreement.Accept) {
    console.warn(`Please review this Macro's Documentation and Licensing before use`);
    console.warn(`Improper use of this macro could result in the loss of Macro Code and UI Extensions`);
    console.warn(`Be sure to backup files before use`);
    await disableSelf();
  }
  try {
    await prepNotifications();
    if (config.WebexNotifications.Messages.JobStarted) {
      await sendWebexMessage('Macro/UI Purge Starting', '', `### The following configuration values will be applied\n\n\`\`\`json\n\n${JSON.stringify({ ApplyConfigs: config.ApplyConfigs }, null, 2)}\n\`\`\`\n### The Following Macros will be purged\n\n\`\`\`json\n\n${JSON.stringify({ Macros: config.Macro }, null, 2)}\n\`\`\`\n### The Following Extension Panels will be purged\n\n\`\`\`json\n\n${JSON.stringify({ ApplyConfigs: config.Extension_Panels }, null, 2)}\n\`\`\``);
    }
  } catch (e) {
    console.error(`Failed to set Webex Notifications, the solution will continue by you may not be notified in the Webex App`);
  }
  if (config.DevMode) {
    console.warn(`config.DevMode is on, it will not complete all actions with this enabled. set this false in order to use this solution`)
    try {
      await sendWebexMessage('Macro/UI Purge DevMode Enabled', 'DevMode is for development against this macro. It will not complete all actions with this enabled', 'Set config.DevMode in the macro to false in order to properly run this solution');
    } catch (e) {
      console.error(`Failed to send DevMode notification over Webex messaging API`)
    }
  }
  if (config.ValidateRoomOSVersion.Mode) {
    try {
      const checkVersion = await Validate_RoomOS_Version(config.ValidateRoomOSVersion.Minimum);
      if (!checkVersion) {
        throw new Error({ Context: `Device doesn't meet the minimum RoomOS Version needed to execute. Minimum Version: ${config.ValidateRoomOSVersion.Minimum}` })
      }
    } catch (e) {
      await handleError(JSON.parse(e.message));
      return;
    }
  }
  try {
    await setConfigs()
  } catch (e) {
    await handleError(JSON.parse(e.message), 'Failed to set configs');
    return;
  }
  try {
    await purgeMacros()
  } catch (e) {
    await handleError(JSON.parse(e.message), 'Failed to purge 1 or more Macros');
    return;
  }
  try {
    await purgePanelIds()
  } catch (e) {
    await handleError(JSON.parse(e.message), 'Failed to purge 1 or more Panels');
    return;
  }
  try {
    console.log({ Report: report })
    if (config.WebexNotifications.Messages.JobCompleted) {
      await sendWebexMessage('Macro/UI Purge Completed!', 'This macro will now purge itself to avoid re-running', `The Following Macros and Extensions were purged`, `${JSON.stringify({ Report: report }, null, 2)}`);
    }
  } catch (e) {
    console.error(`Failed to send JobCompleted notification over Webex messaging API`)
  }
  try {
    disableSelf('delete');
  } catch (e) {

  }
}

/** Sets a delay for the Macro to run */
const dly = 5;

if (!config.DevMode) {
  console.info(`Macro enabled, running purge in ${(dly < 2 ? 2 : dly)} seconds`)
}

setTimeout(init, config.DevMode ? 0 : ((dly < 2 ? 2 : dly) * 1000));