/* Your building: photos and exact manuals for the units your techs actually work on.
   This repository is public. Do NOT add addresses, phone numbers, staff names, door codes,
   or photos that show the building's location.
   Keys are "system/equipment-id" (see drawings.js for the full list). */
window.TG_BUILDING = {
  photos: {
    "hvac/rtu": [
      { src: "photos/hvac-rtu-york.jpg", caption: "YORK packaged rooftop unit. Condenser coils sit in V shapes behind the wire guards. The access doors on the right open into the air side of the unit." },
      { src: "photos/hvac-rtu-trane.jpg", caption: "TRANE Voyager rooftop unit. The black handle is the unit's power disconnect. The white label above it is the nameplate." },
      { src: "photos/hvac-rtu-nameplate.jpg", caption: "TRANE nameplate. Model and serial number are at the top. Below that: voltage (460 V, 3 phase), minimum circuit amps and maximum breaker size, and the refrigerant (R-410A). Have this ready before you call the maker." },
      { src: "photos/hvac-rtu-dirty-coil.jpg", caption: "Dirty condenser coil, seen from inside the V. Dust and fuzz cover the fins, so the unit runs hot and can trip on high pressure. Report it for cleaning." },
      { src: "photos/hvac-rtu-york-display.jpg", caption: "YORK unit display and keypad. Here it shows compressor system 1 stopped. The YORK code flowchart is further down this panel." },
      { src: "photos/hvac-rtu-york-board.jpg", caption: "YORK unit control board with rows of orange relays. Look only. Turn off power and lock out before working in here." },
      { src: "photos/hvac-rtu-compressor.jpg", caption: "Scroll compressor inside a unit. The label shows voltage (460 V, 3 phase) and RLA (running amps, 7.5 here). Compare RLA with your clamp meter reading." }
    ],
    "hvac/chiller": [
      { src: "photos/hvac-chiller-trane.jpg", caption: "TRANE water-cooled chillers A and B in the plant. The long barrels are the evaporator and condenser. The control panel with the keypad sits on top." },
      { src: "photos/hvac-chiller-display.jpg", caption: "Chiller A display with an alarm: Condenser Water Flow Overdue, Unit Shutdown, Reset Required. The chiller did not see condenser water flow. Check the condenser pump and cooling tower before anyone resets it." }
    ],
    "hvac/ahu": [
      { src: "photos/hvac-ahu-evap-coil.jpg", caption: "Inside an air handler: the cooling (evaporator) coil, with the brass expansion valve and copper refrigerant lines in front of it." },
      { src: "photos/hvac-ahu-filters.jpg", caption: "Pleated filters in an air handler's filter rack. The size and rating (12x24x2, MERV 13) are printed on the frame." }
    ],
    "hvac/filters": [
      { src: "photos/hvac-ahu-filters.jpg", caption: "Pleated filters in an air handler's filter rack. The size and rating (12x24x2, MERV 13) are printed on the frame. Order and install the same size and rating." }
    ],
    "hvac/vav": [
      { src: "photos/hvac-vav-control-box.jpg", caption: "Control box on a VAV box with electric heat: three fuses at the top and a contactor at lower left. Turn off power and lock out before opening." },
      { src: "photos/hvac-vav-bas-screen.jpg", caption: "A VAV box on the building automation (BAS) screen: damper position, airflow, supply air temperature, and room temperature against setpoint." }
    ],
    "hvac/exhaust": [
      { src: "photos/hvac-exhaust-motor.jpg", caption: "Inside a GREENHECK roof exhaust fan with the cover off. The motor sits in the middle, above the fan wheel." }
    ],
    "electrical/vfd": [
      { src: "photos/elec-vfd-danfoss.jpg", caption: "DANFOSS VLT HVAC Drive (VFD). Hand On runs the motor from the keypad, Auto On lets the BAS control it, Off stops it, and Reset clears an alarm. Check Alarm Log and write down the alarm before you reset." }
    ],
    "electrical/disc": [
      { src: "photos/elec-fuses.jpg", caption: "Cartridge fuses in a fused switch: 40 amp, Class T. Replace a fuse only with the same class and amp rating, with power off and locked out." }
    ],
    "electrical/lighting": [
      { src: "photos/elec-lighting-4pin-cfl.jpg", caption: "4-pin compact fluorescent lamp (SYLVANIA, 32 W). It runs on a ballast inside the fixture. Match the base and wattage printed on the lamp." }
    ],
    "fire/facp": [
      { src: "photos/fire-facp-notifier.jpg", caption: "NOTIFIER fire alarm control panel. Lights on the left show Fire Alarm, Supervisory and Trouble. Buttons on the right acknowledge, silence and reset. Never silence or reset without permission." }
    ],
    "fire/exit": [
      { src: "photos/fire-exit-battery.jpg", caption: "Emergency battery pack (POWER SENTRY PS1400). It powers the light when normal power fails. Find it inside the fixture when an emergency light fails its test." }
    ]
  },
  /* Code flowcharts for your units. Written in plain words from the maker's manual.
     Never paste the maker's tables here: they are copyrighted. */
  codeGuides: {
    "hvac/rtu": [
      {
        title: "YORK YPAL controller codes",
        source: "Based on the YORK YPAL 70 to 105 Ton Mod G IOM manual, pages 216 to 220 (warnings, auto resets and lockouts). Look up your exact code there. The manual is the final word.",
        start: "The unit display shows a code. Write it down exactly, word and number, and take a photo.",
        question: "What does the code start with?",
        branches: [
          { key: "wrn", code: "WRN-", name: "Warning",
            means: "Something is out of range, usually a sensor, damper or fan. The unit usually keeps running, sometimes at lower capacity.",
            steps: ["Report it today.", "Look for easy causes, like a stuck damper or a loose sensor wire. Look only. Do not open electrical panels."],
            watch: "WRN-FREEZESTAT TRIP: if it does not clear within 5 minutes, it becomes a hot water heating lockout. Call now." },
          { key: "auto", code: "AUTO RESET-", name: "Auto reset",
            means: "The controller stopped part of the unit. It restarts on its own once the problem clears.",
            steps: ["Do not reset anything. Let it recover.", "Check back and note whether it came back on."],
            watch: "TRIP 1 and TRIP 2 count compressor safety trips. A 3rd trip within 2 hours, or no reset within 60 minutes, becomes a LOCKOUT. POWER FAIL means the unit lost power while running." },
          { key: "lock", code: "LOCKOUT-", name: "Lockout",
            means: "Part or all of the unit is shut down and stays off until someone resets it.",
            steps: ["Do not reset it. Call a senior tech.", "Give them the exact code and what you saw, heard and smelled."],
            watch: "LOCKOUT-MANUAL STOP means the unit was stopped: the unit switch is off, the BAS sent a stop, or the phase monitor tripped. Ask before turning anything back on." }
        ],
        end: "Log it in the work order: the code, the time, what you checked and who you called.",
        rules: ["Never jumper or bypass a safety.", "Never reset a lockout without a senior tech.", "Never clear codes just to make them go away."]
      }
    ]
  },
  manuals: {
    "hvac/rtu": [
      { title: "YORK YPAL 70 to 105 Ton Single Packaged Rooftop Units, Mod G: Installation, Operation and Maintenance Manual", note: "Pages 216 to 220 list the warning and fault codes the unit's controller shows. Get it from YORK's professional resources or the RTU Toolkit (scan the QR code on the unit).", url: "https://www.york.com/commercial-equipment/professionals" },
      { title: "YORK YPAL Series 100 Single Package, 120 to 150 Tons: Engineering Guide (Form 100.50-EG11)", note: "Physical data, wiring and general arrangement drawings. Get it from YORK's professional resources.", url: "https://www.york.com/commercial-equipment/professionals" }
    ]
  }
};
