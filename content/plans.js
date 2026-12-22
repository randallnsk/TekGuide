/* How to read building drawings: walkthrough, symbols, sheet numbers and abbreviations.
   Symbols are drawn here from common U.S. conventions. Every design office changes them a little,
   so the page always sends the tech to the legend in their own drawing set. No real building is shown. */
(function () {
  'use strict';
  // Drawing helpers. Each symbol sits in an 80 x 56 box and uses the text color.
  function a(o) { var s = ''; for (var k in o) s += ' ' + k + '="' + o[k] + '"'; return s; }
  var P = function (d, c) { return '<path' + a({ d: d, 'class': c || 'y-l' }) + '/>'; };
  var C = function (x, y, r, c) { return '<circle' + a({ cx: x, cy: y, r: r, 'class': c || 'y-l' }) + '/>'; };
  var R = function (x, y, w, h, c) { return '<rect' + a({ x: x, y: y, width: w, height: h, 'class': c || 'y-l' }) + '/>'; };
  var T = function (x, y, s, z) { return '<text' + a({ x: x, y: y, 'class': 'y-t', 'font-size': z || 14, 'text-anchor': 'middle' }) + '>' + s + '</text>'; };
  var BOW = 'M26 18L54 38V18L26 38Z';
  var PIPE = P('M4 28H26M54 28H76');
  var pipe = function (label) { return P('M4 28H26M54 28H76') + T(40, 33, label); };

  window.TG_PLANS = {
    lead: 'A drawing set is a map of the building. Learn the map and you can find the shutoff, the breaker or the box above the ceiling before you climb a ladder.',
    danger: 'Drawings can be wrong or out of date. Never use one to prove that power is off, a pipe is empty, or a wall or slab is safe to cut. Lock out, test, and check in the field.',

    kinds: [
      { name: 'Design drawings', text: 'What the engineers planned. Often stamped "Issued for Construction" or "IFC". The real building may differ.' },
      { name: 'Redlines', text: 'A printed set the installers marked by hand, usually in red, to show what they changed.' },
      { name: 'As-builts', text: 'The set that shows what was actually installed, based on those marks. Start here when you have them.' },
      { name: 'Record drawings', text: 'A clean set the designer made from the contractor\'s marks. Many people call these as-builts too. The designer may not have checked every change in person.' }
    ],

    steps: [
      { title: 'Pick the right set', text: 'Look for the newest set for your area. Remodels often have their own small set, and it beats the original for that suite. Check the date and the words **As-Built** or **Record** on the cover or title block.' },
      { title: 'Read the title block', text: 'It is on the right side or bottom corner of every sheet. It gives the sheet number, sheet title, date, scale and the list of changes.' },
      { title: 'Use the sheet index', text: 'The first page lists every sheet. The letter tells you the trade: **M** for HVAC, **P** for plumbing, **E** for electrical. See the Sheets tab.' },
      { title: 'Open the legend before you trust a symbol', text: 'Each trade has a legend, often on sheet 001 or the first sheet of that trade. It shows what every symbol means **in this set**. If it does not match this app, go with the legend.' },
      { title: 'Find where you are', text: 'Match the north arrow, then find the column grid: letters one way, numbers the other. Say where something is by its grid spot, like "near C-4". Use room numbers too, but they can change after a remodel.' },
      { title: 'Follow the line', text: 'Put a finger on the item and trace the duct, pipe or circuit back to where it starts. Watch for arrows, size changes and notes like "UP", "DN" or "SEE M-301".' },
      { title: 'Jump to the detail or schedule', text: 'A circle with two numbers sends you to another drawing: top number is the detail, bottom number is the sheet. A tag like **VAV-2-14** sends you to a schedule, which is a table with sizes, airflow, voltage and model.' },
      { title: 'Check it in the field', text: 'Look at the real thing before you act. If the drawing is wrong, write down what you found, with the sheet number and grid spot, and tell your supervisor so the set gets fixed.' }
    ],

    sheet: {
      caption: 'A made-up HVAC sheet. Match the numbers to the list.',
      marks: [
        [40, 22, 'Column grid. Letters one way, numbers the other. Use it like a street corner: "near A-2".'],
        [66, 92, 'Main supply duct. **24x12** means 24 inches wide as you see it from above, and 12 inches tall.'],
        [146, 126, 'VAV box and its tag. Look up VAV-1-3 in the VAV schedule for its airflow and size.'],
        [184, 182, 'Supply diffuser. The note under it shows how much air it should give, here 200 CFM.'],
        [96, 196, 'Return grille. Air goes back to the unit from here.'],
        [226, 146, 'Thermostat. The dashed line shows which box it controls.'],
        [282, 60, 'Detail bubble. Go to detail 3 on sheet M-501.'],
        [262, 212, 'Revision cloud with a triangle. Something here changed. Look up change 1 in the title block.'],
        [342, 254, 'Title block. Sheet number, title, date and scale.']
      ],
      svg:
        R(4, 4, 352, 288, 'y-l') +
        P('M56 34V232M176 34V232M296 34V232M44 48H330M44 222H330', 'y-g') +
        C(56, 22, 11) + T(56, 26, '1', 12) + C(176, 22, 11) + T(176, 26, '2', 12) + C(296, 22, 11) + T(296, 26, '3', 12) +
        C(24, 48, 11) + T(24, 52, 'A', 12) + C(24, 222, 11) + T(24, 226, 'B', 12) +
        P('M56 48H296V222H56Z', 'y-w') + P('M220 120V222', 'y-w') +
        R(60, 66, 180, 18, 'y-d') + T(200, 79, '24x12', 11) +
        P('M118 84V104M130 84V104') + R(108, 104, 32, 22, 'y-d') + T(180, 112, 'VAV-1-3', 11) +
        P('M118 126V160M130 126V150H164V168M118 160H152V168') + R(146, 168, 24, 24) + P('M146 168L170 192M170 168L146 192') + T(158, 208, '200 CFM', 11) +
        R(76, 168, 24, 24) + P('M76 192L100 168') +
        C(206, 146, 9) + T(206, 150, 'T', 11) + P('M197 142L141 118', 'y-h') +
        C(268, 84, 16) + P('M252 84H284') + T(268, 80, '3', 11) + T(268, 95, 'M501', 9.5) + P('M252 84H256') +
        P('M232 172q6-9 12 0q6-9 12 0q6-9 12 0q6-9 12 0q9 6 0 12q9 6 0 12q-6 9-12 0q-6 9-12 0q-6 9-12 0q-6 9-12 0q-9-6 0-12q-9-6 0-12z') + P('M284 214l8-14 8 14z') + T(292, 212, '1', 9) +
        P('M4 240H356M236 240V292') + T(272, 258, 'M-101', 16) + T(284, 274, 'FLOOR 1 HVAC', 10) + T(280, 287, 'AS-BUILT', 10) +
        C(40, 266, 14) + P('M40 280V252M35 260L40 252L45 260') + T(62, 262, 'N', 13) +
        P('M90 272H190M90 266V278M140 266V278M190 266V278') + R(90, 269, 50, 6, 'y-f') + T(90, 262, '0', 10) + T(140, 262, '8 ft', 10) + T(190, 262, '16 ft', 10)
    },

    practice: [
      { title: 'A room is too hot', sys: 'hvac', steps: ['Open the HVAC floor plan for that floor (an **M-1xx** sheet) and find the room.', 'Find the supply diffusers in the room. Trace the duct back to the first **VAV** box.', 'Read its tag, like VAV-2-14, and its grid spot. That is the ceiling tile to open.', 'Look up the tag in the VAV schedule. Compare the listed airflow with what the controls show.', 'Keep tracing to see which air handler or rooftop unit feeds it. If other rooms on that unit are hot too, start there.'] },
      { title: 'A pipe is leaking and you need the shutoff', sys: 'plumbing', steps: ['If water is flowing now, close the nearest valve you know and get help first. Read drawings after.', 'Open the plumbing floor plan (a **P-1xx** sheet) and find the leak by grid spot.', 'Read the letters on the line: CW, HW, HWR. Red fire sprinkler pipe is on the **FP** or **F** sheets instead, and it is not yours to shut off without approval.', 'Trace back toward the riser. The first valve symbol you reach is the likely shutoff.', 'Check the riser diagram to see what else goes dry when you close it. Warn people first, above all in patient areas.'] },
      { title: 'An outlet is dead', sys: 'electrical', steps: ['Open the power plan (an **E** sheet, usually titled Power) and find the outlet.', 'Read the note by it. **LP2A-12** means panel LP2A, circuit 12.', 'Find panel LP2A on the plan, then check its panel schedule to see what else is on circuit 12.', 'At the panel, compare with the door directory. Circuits get moved, so either one can be wrong.', 'Test with a meter before any work. A drawing never proves the power is off.'] }
    ],

    groups: [
      { id: 'basics', name: 'Basics', color: 'var(--fg)', items: [
        { n: 'Solid line', svg: P('M6 28H74'), d: 'An edge you can see, or something new being installed.' },
        { n: 'Dashed line', svg: P('M6 28H74', 'y-h'), d: 'Something hidden or overhead, like a beam above or a pipe under the slab. On demolition sheets it means "remove this".' },
        { n: 'Center line', svg: P('M4 28H26M32 28H40M46 28H76'), d: 'Long dash, short dash. The middle of a column, door or pipe.' },
        { n: 'Column grid bubble', svg: C(40, 18, 13) + T(40, 23, 'C') + P('M40 31V54', 'y-g'), d: 'Your address system. Letters run one way and numbers the other.' },
        { n: 'Detail bubble', svg: C(40, 28, 22) + P('M18 28H62') + T(40, 23, '3') + T(40, 42, 'A501', 11), d: 'Go to detail 3 on sheet A501.' },
        { n: 'Section cut', svg: C(28, 34, 18) + P('M10 34H46') + T(28, 30, '2', 12) + T(28, 45, 'A301', 10) + P('M17 13L28 2L39 13Z', 'y-f') + P('M46 34H76'), d: 'The building is "sliced" along this line. The arrow shows which way you are looking. The numbers work like a detail bubble.' },
        { n: 'Revision cloud and triangle', svg: P('M12 18q6-10 13 0q6-10 13 0q6-10 13 0q10 6 0 13q6 10-6 10q-6 9-13 0q-6 9-13 0q-13 0-7-10q-10-6 0-13z') + P('M58 48l9-16 9 16z') + T(67, 46, '2', 10), d: 'This area changed. Match the number in the triangle to the revision list in the title block.' },
        { n: 'North arrow', svg: C(40, 32, 18) + P('M40 50V14M34 24L40 14L46 24') + T(62, 18, 'N', 13), d: 'Turn the sheet until this matches the building. "Plan north" may be a bit off from true north.' },
        { n: 'Scale bar', svg: P('M8 34H72M8 28V40M40 28V40M72 28V40') + R(8, 31, 32, 6, 'y-f') + T(8, 22, '0', 11) + T(40, 22, '8', 11) + T(66, 22, '16 ft', 11), d: 'Shows real distance. It stays right when the page is printed smaller. Use written sizes first, and never measure off a phone screen.' },
        { n: 'Match line', svg: P('M40 4V52', 'y-m') + T(18, 32, '101A', 11) + T(62, 32, '101B', 11), d: 'The floor was too big for one sheet. It carries on, at this line, on the sheet named beside it.' },
        { n: 'Door swing', svg: P('M4 44H22M58 44H76M22 44V10') + P('M22 10A34 34 0 0 1 56 44', 'y-g'), d: 'The curve shows which way the door opens. A number by it points to the door schedule.' },
        { n: 'Stairs', svg: R(10, 14, 60, 28) + P('M20 14V42M30 14V42M40 14V42M50 14V42M60 14V42M14 28H64M56 23L64 28L56 33') + T(40, 54, 'UP', 11), d: 'The arrow and word tell you if it goes up or down from this floor.' }
      ] },
      { id: 'hvac', name: 'HVAC', color: 'var(--c-hvac)', items: [
        { n: 'Supply diffuser', svg: R(22, 10, 36, 36) + P('M22 10L58 46M58 10L22 46'), d: 'Blows conditioned air into the room. Often a square with an X. The nearby number is airflow in CFM.' },
        { n: 'Return or exhaust grille', svg: R(22, 10, 36, 36) + P('M22 46L58 10'), d: 'Pulls air out of the room. Often a square with one diagonal line. The tag tells you return (R) or exhaust (E).' },
        { n: 'Rectangular duct size', svg: P('M4 14H76M4 42H76') + T(40, 33, '24x12'), d: 'The first number is the side you can see on this drawing. On a floor plan that is the width, so 24 wide and 12 tall.' },
        { n: 'Round duct size', svg: P('M4 18H76M4 38H76') + T(40, 33, '10"Ø', 13), d: 'Ø means diameter. This duct is 10 inches across.' },
        { n: 'Flexible duct', svg: P('M4 28q4-14 8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0'), d: 'The wavy line is the soft duct that runs to a diffuser. A common spot for kinks and leaks.' },
        { n: 'VAV box', svg: P('M4 22H20M4 34H20M60 22H76M60 34H76') + R(20, 12, 40, 32) + T(40, 33, 'VAV', 13), d: 'Controls how much air a zone gets. Its tag points to the VAV schedule.' },
        { n: 'Volume damper', svg: P('M4 14H76M4 42H76M28 38L52 18') + C(40, 28, 3, 'y-f'), d: 'A hand-set damper used to balance air. Often marked VD. Do not move it without asking. It changes other rooms.' },
        { n: 'Fire or smoke damper', svg: P('M4 14H76M4 42H76M40 6V50M34 6V50') + T(60, 33, 'FD', 13), d: 'Closes to stop fire or smoke at a rated wall. FD is fire, SD is smoke, FSD is both. Never block or wire one open.' },
        { n: 'Thermostat', svg: C(40, 28, 16) + T(40, 34, 'T', 17), d: 'Room temperature control or sensor. A tag or dashed line shows what it controls. H in the circle is humidity.' },
        { n: 'Duct going up or down', svg: R(20, 10, 40, 36) + P('M20 10L60 46M60 10L20 46'), d: 'A duct cut open where it passes through the floor. An X usually means supply, one diagonal usually means return.' },
        { n: 'Equipment tag', svg: R(10, 14, 60, 28) + T(40, 33, 'AHU-2', 15), d: 'The unit\'s name. The same name is in the schedule, on the controls screen and, ideally, on the unit.' }
      ] },
      { id: 'plumbing', name: 'Plumbing', color: 'var(--c-plumb)', items: [
        { n: 'Cold water', svg: P('M4 18H30M36 18H39M45 18H76') + pipeLow('CW'), d: 'Often a long dash and one dot, or a solid line with the letters CW.' },
        { n: 'Hot water', svg: P('M4 18H26M32 18H35M41 18H44M50 18H76') + pipeLow('HW'), d: 'Often a long dash and two dots, or the letters HW.' },
        { n: 'Hot water return', svg: P('M4 18H22M28 18H31M37 18H40M46 18H49M55 18H76') + pipeLow('HWR'), d: 'Often three dots, or HWR. Brings hot water back to the heater so taps get hot fast.' },
        { n: 'Drain or waste', svg: pipe('SAN'), d: 'Usually a solid line marked SAN, S or W. The slope may be noted, like 1/4" per foot. Below-floor pipe may be a heavier or dashed line.' },
        { n: 'Vent', svg: P('M4 28H76', 'y-h') + T(40, 48, 'V', 13), d: 'Usually dashed. Lets air into the drains so traps keep their water and sewer gas stays out.' },
        { n: 'Shutoff valve', svg: PIPE + P(BOW), d: 'The bow tie shape means a valve. A plain bow tie is often a gate valve.' },
        { n: 'Ball valve', svg: PIPE + P(BOW) + C(40, 28, 6, 'y-o'), d: 'Often a bow tie with an open circle. Quarter turn: handle across the pipe is closed.' },
        { n: 'Globe valve', svg: PIPE + P(BOW) + C(40, 28, 6, 'y-f'), d: 'Often a bow tie with a filled dot. Used to control flow, not just stop it.' },
        { n: 'Check valve', svg: P('M4 28H24M56 28H76M24 14V42M56 14V42M24 42L56 14M44 14H56V25'), d: 'Lets water go one way only. This one is drawn many ways, so check the legend. An arrow shows the flow.' },
        { n: 'Floor drain', svg: R(22, 10, 36, 36) + C(40, 28, 13) + T(40, 32, 'FD', 11), d: 'A circle, often in a square, marked FD. FS is a floor sink. Pour water in unused ones so the trap does not dry out.' },
        { n: 'Cleanout', svg: P('M4 28H48') + C(56, 28, 8) + T(40, 50, 'CO', 12), d: 'Where a drain can be opened to clear a clog. CO, or FCO in the floor and WCO in the wall.' },
        { n: 'Riser', svg: C(40, 24, 11) + T(40, 50, 'CW-3', 12) + P('M4 24H29'), d: 'A pipe that runs between floors. Its number matches the riser diagram, which shows the whole pipe from bottom to top.' },
        { n: 'Pipe up or down', svg: P('M4 28H16M46 28H76') + C(22, 28, 6) + P('M46 20A8 8 0 0 0 46 36'), d: 'A full circle usually means the pipe turns up toward you. A half circle usually means it drops away.' }
      ] },
      { id: 'electrical', name: 'Electrical', color: 'var(--c-elec)', items: [
        { n: 'Outlet (duplex)', svg: C(40, 28, 14) + P('M35 6V50M45 6V50'), d: 'A circle with two lines. The label tells you more: GFI or GFCI, WP for weatherproof.' },
        { n: 'Four-plug outlet (quad)', svg: C(40, 28, 14) + P('M35 6V50M45 6V50M18 23H62M18 33H62'), d: 'Two outlets side by side in one box.' },
        { n: 'Light switch', svg: T(34, 38, 'S', 28) + T(50, 44, '3', 14), d: 'S is a switch. A small 3 means two switches run the same light. Other small letters show which lights it controls.' },
        { n: 'Ceiling light', svg: R(12, 16, 56, 24) + T(40, 33, 'A', 15), d: 'A rectangle, usually with a type letter. Look up the letter in the fixture schedule.' },
        { n: 'Light on emergency power', svg: R(12, 16, 56, 24) + P('M12 40L68 16V40Z', 'y-f'), d: 'Often half shaded or marked EM. It stays on, or comes back on, when the power fails.' },
        { n: 'Exit sign', svg: C(40, 28, 14) + P('M30 18L50 38M50 18L30 38M54 28H74M67 22L74 28L67 34'), d: 'Often a circle with an X. Arrows show which way the sign points, and shading shows the lit side.' },
        { n: 'Junction box', svg: C(40, 28, 14) + T(40, 34, 'J', 16), d: 'A box where wires join, often above the ceiling.' },
        { n: 'Panel', svg: R(18, 20, 44, 14, 'y-f') + T(40, 50, 'LP2A', 12), d: 'The breaker panel. Its name leads you to the panel schedule, which lists every circuit.' },
        { n: 'Home run', svg: P('M6 40Q30 8 66 22M56 14L68 23L54 28') + P('M26 18L34 28M34 15L41 25') + T(40, 52, 'LP2A-12', 12), d: 'The arrow means "this goes back to the panel". LP2A-12 is panel LP2A, circuit 12.' },
        { n: 'Motor', svg: C(40, 28, 16) + T(40, 34, 'M', 16), d: 'A motor, sometimes with the horsepower inside. On a one-line, M in a circle can also be a meter, so read the label.' },
        { n: 'Disconnect switch', svg: P('M4 28H18') + R(18, 14, 36, 28) + P('M24 34L46 20') + P('M54 28H76'), d: 'The shutoff near a machine. This is where the lock goes. Drawn many ways, so check the legend.' }
      ] },
      { id: 'oneline', name: 'One-line', color: 'var(--c-elec)', items: [
        { n: 'What a one-line is', svg: P('M40 2V12M40 24V34M12 34H68M20 34V52M40 34V52M60 34V52') + R(34, 12, 12, 12), d: 'The family tree of the power system. Utility at the top, panels at the bottom. One line stands for all the wires.' },
        { n: 'Breaker', svg: P('M40 2V14M40 42V54') + P('M40 14A16 14 0 0 1 40 42') + T(20, 33, '225A', 11), d: 'Often a small arc or a small square on the line. The number is its size in amps.' },
        { n: 'Switch', svg: P('M40 2V16M40 40V54M40 40L26 18') + C(40, 16, 2.5, 'y-f') + C(40, 40, 2.5, 'y-f'), d: 'A line that swings open like a gate. With a fuse symbol under it, it is a fused switch.' },
        { n: 'Fuse', svg: P('M40 2V12M40 44V54') + R(33, 12, 14, 32) + P('M40 12V44'), d: 'A small rectangle or an S curve on the line. Replace only with the same type and size.' },
        { n: 'Transformer', svg: P('M40 2V12M16 12q6 12 12 0q6 12 12 0q6 12 12 0q6 12 12 0M16 44q6-12 12 0q6-12 12 0q6-12 12 0q6-12 12 0M40 44V54'), d: 'Two rows of bumps, or two linked circles. Changes the voltage, like 480 to 208/120. Size is in kVA.' },
        { n: 'Generator', svg: C(40, 28, 17) + T(40, 34, 'G', 17), d: 'Backup power. Follow it to a transfer switch to see what it feeds.' },
        { n: 'Transfer switch (ATS)', svg: P('M20 2V16M60 2V16M40 44V54M40 44L22 18') + C(20, 16, 2.5, 'y-f') + C(60, 16, 2.5, 'y-f') + C(40, 44, 2.5, 'y-f') + T(62, 38, 'ATS', 12), d: 'Two sources in, one out. It moves the load to the generator when normal power fails. Both sides can be live.' },
        { n: 'Ground', svg: P('M40 6V24M22 24H58M28 32H52M34 40H46'), d: 'Connection to earth.' }
      ] },
      { id: 'fire', name: 'Fire', color: 'var(--c-fire)', items: [
        { n: 'Fire alarm panel', svg: R(14, 14, 52, 28) + T(40, 33, 'FACP', 14), d: 'The main fire alarm panel. FAA or ANN is the smaller display, often by the front door.' },
        { n: 'Smoke detector', svg: C(40, 28, 16) + T(40, 34, 'S', 16), d: 'A circle or square with an S. In a duct it may say SD or DD.' },
        { n: 'Heat detector', svg: C(40, 28, 16) + T(40, 34, 'H', 16), d: 'Used where smoke or steam would cause false alarms. On HVAC sheets, H can mean humidity.' },
        { n: 'Pull station', svg: R(26, 14, 28, 28) + T(40, 34, 'F', 17), d: 'The handle people pull. Often a square with an F.' },
        { n: 'Horn and strobe', svg: R(24, 14, 32, 28) + T(40, 33, 'HS', 14), d: 'Sound and flashing light. A number like 75 or 110 is the strobe brightness in candela.' },
        { n: 'Sprinkler head', svg: P('M4 28H76') + C(40, 28, 7, 'y-o'), d: 'Drawn as a small circle on the branch pipe. The legend shows which ones hang down, stand up or come from the wall.' },
        { n: 'Flow and tamper switch', svg: P('M4 36H76') + R(10, 10, 26, 18) + T(23, 24, 'FS', 12) + R(44, 10, 26, 18) + T(57, 24, 'TS', 12) + P('M23 28V36M57 28V36'), d: 'FS tells the panel that sprinkler water is moving. TS tells it a fire valve was touched. Call before you move either.' },
        { n: 'Fire department connection', svg: P('M4 28H40M40 28L58 14M40 28L58 42M56 8L66 18M66 38L56 48') + T(20, 48, 'FDC', 12), d: 'Where the fire truck hooks up. Keep it clear at all times.' },
        { n: 'Rated wall', svg: P('M4 20H76M4 36H76') + T(40, 33, '1 HR', 13), d: 'A wall that holds back fire or smoke. The rating may be words or a special line pattern. Any hole you make must be sealed the right way. Ask first.' }
      ] }
    ],

    sheetNote: 'A common pattern is **M-101**: M is the trade, the first 1 means a floor plan, and 01 is the sheet number, which is often the floor. Many offices use their own version, so always check the index.',
    letters: [['G', 'General: cover, index, codes'], ['C', 'Civil: site, storm drains, underground utilities'], ['L', 'Landscape and irrigation'], ['S', 'Structural: beams, columns, slabs'], ['A', 'Architectural: walls, doors, ceilings, room numbers'], ['I', 'Interiors: finishes and furniture'], ['F or FP', 'Fire protection: sprinklers, fire pump'], ['FA', 'Fire alarm, in sets that split it out'], ['P', 'Plumbing: water, drains, gas'], ['M', 'Mechanical: HVAC'], ['E', 'Electrical: power, lighting, one-line'], ['T', 'Telecom and data'], ['LS', 'Life safety: exits and rated walls, in sets that split it out']],
    types: [['0', 'Legend, notes and symbols'], ['1', 'Floor plans, looking down'], ['2', 'Elevations, looking straight at a wall'], ['3', 'Sections, a slice through the building'], ['4', 'Close-up plans, like a mechanical room'], ['5', 'Details'], ['6', 'Schedules and diagrams'], ['7, 8', 'Whatever that office needs'], ['9', '3D views']],
    where: [['Which box feeds this room', 'M floor plan'], ['What size or model it is', 'Schedules, on the M, P or E sheets'], ['Where the water shuts off', 'P floor plan, then the riser diagram'], ['Which panel and circuit', 'E power or lighting plan, then the panel schedule'], ['What a generator feeds', 'E one-line diagram'], ['What is above this ceiling', 'Reflected ceiling plan (A), then M, P, E and F plans'], ['If a wall is fire rated', 'Life safety plan or A floor plan'], ['How the controls should work', 'Controls sheets: "sequence of operations"']],
    abbr: [['ABV / BLW', 'Above / below'], ['AFF', 'Above finished floor. Height from the floor you walk on'], ['AFG', 'Above finished grade. Height from the ground outside'], ['AP', 'Access panel'], ['BOD / BOP', 'Bottom of duct / bottom of pipe'], ['CFM', 'Cubic feet per minute. Airflow'], ['CHWS / CHWR', 'Chilled water supply / return'], ['CLG', 'Ceiling, or cooling in a schedule'], ['CWS / CWR', 'Condenser water supply / return on HVAC sheets'], ['DN', 'Down'], ['(E) or EX', 'Existing. It was there before this project'], ['EA', 'Exhaust air'], ['EC / MC / PC', 'Electrical, mechanical or plumbing contractor'], ['EF', 'Exhaust fan'], ['GPM', 'Gallons per minute. Water flow'], ['HWS / HWR', 'Heating hot water supply / return on HVAC sheets. On plumbing sheets, HWR is domestic hot water return'], ['IE or INV', 'Invert elevation. Height of the inside bottom of a pipe'], ['(N)', 'New'], ['NC / NO', 'Normally closed / normally open'], ['NIC', 'Not in contract. Someone else did it'], ['NTS', 'Not to scale. Do not measure it'], ['OA', 'Outside air'], ['OC', 'On center. Spacing from middle to middle'], ['RA / SA', 'Return air / supply air'], ['RCP', 'Reflected ceiling plan. The ceiling, drawn as if seen in a mirror on the floor'], ['RFI', 'Request for information. A question the builder asked, with the answer'], ['TYP', 'Typical. The same everywhere it repeats'], ['UNO', 'Unless noted otherwise'], ['VIF', 'Verify in field. Go measure it yourself'], ['VTR', 'Vent through roof'], ['W/', 'With']]
  };
  function pipeLow(label) { return T(40, 42, label, 15); }
})();
