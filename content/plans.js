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

/* Practice sheet: one made-up clinic floor drawn four ways (HVAC, plumbing, electrical, fire).
   Original drawing. Not a real building and not copied from any real plan. */
(function () {
  'use strict';
  function p(d, c) { return '<path d="' + d + '" class="' + (c || 'k') + '"/>'; }
  function t(x, y, s, c, r) { return '<text x="' + x + '" y="' + y + '" class="' + (c || 't') + '" text-anchor="middle"' + (r ? ' transform="rotate(' + r + ' ' + x + ' ' + y + ')"' : '') + '>' + s + '</text>'; }
  function r(x, y, w, h, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" class="' + (c || 'k') + '"/>'; }
  function o(x, y, q, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + q + '" class="' + (c || 'k') + '"/>'; }
  function doorUp(x) { return p('M' + x + ' 290V250A40 40 0 0 1 ' + (x + 40) + ' 290', 'b'); }
  function doorDn(x) { return p('M' + x + ' 350V390A40 40 0 0 0 ' + (x + 40) + ' 350', 'b'); }
  function room(x, y, n, no) { return t(x, y, n, 'n') + t(x, y + 13, no, 'n'); }
  function wave(x, y1, y2) { var s = 'M' + x + ' ' + y1, up = y2 < y1, n = Math.round(Math.abs(y2 - y1) / 7), d = (y2 - y1) / n; for (var i = 0; i < n; i++) s += 'q' + (i % 2 ? -10 : 10) + ' ' + d / 2 + ' 0 ' + d; return p(s); }
  function diff(x, y, cfm, dx) { return r(x - 13, y - 13, 26, 26, 'f') + p('M' + (x - 13) + ' ' + (y - 13) + 'l26 26M' + (x + 13) + ' ' + (y - 13) + 'l-26 26') + t(x + (dx || 40), y + 4, cfm, 's'); }
  function ret(x, y) { return r(x - 12, y - 12, 24, 24, 'f') + p('M' + (x - 12) + ' ' + (y + 12) + 'l24-24') + t(x, y + 25, 'R', 's'); }
  function tag(x, y, s, q) { return o(x, y, q || 11, 'f') + t(x, y + 4.5, s); }
  function light(x, y, s, em) { return r(x - 24, y - 12, 48, 24, 'f') + (em ? p('M' + (x - 24) + ' ' + (y + 12) + 'l48-24v24z', 'x') : t(x, y + 5, s)); }
  function plug(x, y, q) { return o(x, y, 8, 'f') + p('M' + (x - 3) + ' ' + (y - 13) + 'v26M' + (x + 3) + ' ' + (y - 13) + 'v26' + (q ? 'M' + (x - 13) + ' ' + (y - 3) + 'h26M' + (x - 13) + ' ' + (y + 3) + 'h26' : '')); }
  function valve(x, y, dot) { return p('M' + (x - 11) + ' ' + (y - 7) + 'l22 14v-14l-22 14z', 'f') + (dot ? o(x, y, 4, 'f') : ''); }
  function bub(x, y, a, b) { return o(x, y, 17, 'f') + p('M' + (x - 17) + ' ' + y + 'h34') + t(x, y - 4, a, 's') + t(x, y + 11, b, 's'); }
  function lab(x, y, s) { var w = s.length * 8 + 6; return r(x - w / 2, y - 7, w, 14, 'pp') + t(x, y + 4.5, s); }

  var base =
    p('M60 20V600M400 20V600M690 20V600M940 20V600M36 70H970M36 350H970M36 570H970', 'g') +
    [[60, '1'], [400, '2'], [690, '3'], [940, '4']].map(function (c) { return o(c[0], 24, 13, 'bf') + t(c[0], 29, c[1], 'n'); }).join('') +
    [[70, 'A'], [350, 'B'], [570, 'C']].map(function (c) { return o(24, c[0], 13, 'bf') + t(24, c[0] + 5, c[1], 'n'); }).join('') +
    p('M60 440V70H940V570H60V490', 'w') +
    p('M230 70V290M400 70V290M570 70V290M690 70V290M330 350V570M480 350V570M590 350V570M690 350V570M800 350V570' +
      'M60 290H180M220 290H350M390 290H520M560 290H640M680 290H860M900 290H940M60 350H90M170 350H340M380 350H500M540 350H610M650 350H710M750 350H820M860 350H940', 'v') +
    [180, 350, 520, 640, 860].map(doorUp).join('') + [340, 500, 610, 710, 820].map(doorDn).join('') + p('M60 440H110A50 50 0 0 1 60 490', 'b') +
    [[60, 70], [400, 70], [690, 70], [940, 70], [60, 350], [400, 350], [690, 350], [940, 350], [60, 570], [400, 570], [690, 570], [940, 570]].map(function (c) { return r(c[0] - 6, c[1] - 6, 12, 12, 'c'); }).join('') +
    room(105, 90, 'EXAM', '101') + room(275, 90, 'EXAM', '102') + room(445, 90, 'EXAM', '103') + room(596, 90, 'TOILET', '104') + room(740, 90, 'MECH', '105') +
    room(105, 548, 'WAITING', '106') + room(445, 548, 'RECEPTION', '107') + room(516, 548, 'ELEC', '108') + room(660, 548, 'JAN', '109') + room(745, 548, 'STAIR', '1') + room(845, 548, 'STORAGE', '110') +
    p('M700 430H790M700 445H790M700 460H790M700 475H790M700 490H790M700 505H790M745 520V425M740 433L745 425L750 433', 'b') + t(775, 418, 'UP', 'n') +
    r(211, 118, 17, 24, 'b') + r(232, 118, 17, 24, 'b') + r(402, 118, 17, 24, 'b') + r(572, 170, 17, 24, 'b') +
    r(636, 72, 24, 9, 'b') + '<ellipse cx="648" cy="94" rx="10" ry="13" class="b"/>' + r(594, 402, 26, 26, 'b');

  function duct(d) { return p(d, 'du'); }
  var S = {};
  S.hvac = { no: 'M-101', title: 'HVAC PLAN', color: 'var(--c-hvac)', note: '1. ROOMS RETURN THROUGH THE SPACE ABOVE THE CEILING.',
    art:
      duct('M800 126H730V304H420L400 308H100V326H400L420 330H758V154H800') + t(610, 322, '24x12') + t(280, 322, '16x8') +
      p('M720 286H768M720 294H768') + t(784, 283, 'FD') +
      r(800, 105, 110, 70, 'f') + p('M835 105V175M870 105V175') + t(855, 193, 'AHU-1') + duct('M910 124H940V152H910') + t(925, 116, 'OA') +
      duct('M312 308V258H322V308M482 304V258H492V304M222 326V372H232V326') +
      duct('M310 228V202H139V190H310V180H324V228') + wave(145, 190, 148) + wave(317, 180, 138) + p('M256 204L270 188') + o(263, 196, 2.5, 'x') + t(263, 218, 'VD') +
      duct('M480 228V180H494V228') + wave(487, 180, 138) +
      duct('M220 402V440H130V452H416V440H234V402') + wave(136, 452, 487) + wave(270, 452, 487) + wave(410, 452, 487) + p('M343 453L357 439') + o(350, 446, 2.5, 'x') + t(350, 468, 'VD') +
      [[290, 228, 317, 'VAV-1-1', 262, 247], [460, 228, 487, 'VAV-1-2', 432, 247], [200, 372, 227, 'VAV-1-3', 288, 384]].map(function (v) { return r(v[0], v[1], 54, 30, 'vb') + p('M' + (v[2] - 9) + ' ' + (v[1] + 22) + 'l18-14') + t(v[4], v[5], v[3]); }).join('') +
      diff(145, 135, '150 CFM') + diff(317, 125, '150 CFM') + diff(487, 125, '150 CFM') + diff(136, 500, '200 CFM') + diff(270, 500, '200 CFM', -40) + diff(410, 500, '120 CFM', -42) +
      ret(90, 220) + ret(260, 160) + ret(430, 170) + ret(100, 400) + ret(450, 420) +
      p('M373 208L345 236M543 208L515 236M308 412L255 396', 'h ct') + tag(384, 205, 'T') + tag(554, 205, 'T') + tag(318, 418, 'T') +
      r(596, 134, 24, 24, 'f') + p('M596 158l24-24') + t(608, 173, 'E', 's') + duct('M620 140H650V152H620') + r(650, 134, 24, 24, 'f') + p('M650 158l24-24') + t(634, 192, '8"Ø UP TO', 's') + t(632, 205, 'EF-1 ON ROOF', 's') +
      bub(890, 232, '3', 'M501') + p('M873 225L850 200'),
    items: [
      ['Air handling unit', 855, 146, 120, 100, 'tag:AHU-1', 'hvac/ahu', 'AHU-1 heats, cools, filters and pushes the air. Every supply duct on this sheet starts here. Look up AHU-1 in the schedule for its size, voltage and airflow.'],
      ['Fire damper', 744, 290, 70, 30, 'hvac:7', '', 'The duct goes through a rated wall here, so a damper sits inside it. It closes to slow a fire. There should be an access door close by.'],
      ['Main supply duct', 610, 317, 90, 34, 'hvac:2', '', '24 inches wide and 12 inches tall. Going left it gets smaller, to 16x8, because each VAV box takes some of the air.'],
      ['VAV box', 317, 243, 60, 38, 'hvac:5', 'hvac/vav', 'VAV-1-1 controls the air for Exam 101 and 102. If both rooms are too hot, start at this box. It is above the ceiling in 102. Tags often carry a floor or air handler number, so use the whole tag when you look it up.'],
      ['Supply diffuser', 317, 125, 36, 36, 'hvac:0', '', 'The X means supply air. This one should give 150 CFM. An air balance hood tells you what it really gives.'],
      ['Return grille', 90, 220, 36, 36, 'hvac:1', '', 'One slash means air is leaving the room. Note 1 says it goes back through the space above the ceiling, so you will not see a return duct here.'],
      ['Flexible duct', 145, 169, 30, 40, 'hvac:4', '', 'The wavy line is soft duct. If one room is weak and the room next to it is fine, look here for a kink, a tear or a loose clamp.'],
      ['Volume damper', 263, 200, 34, 34, 'hvac:6', '', 'A hand damper that balances the air between rooms. Mark where the handle is before you touch it, and ask first.'],
      ['Thermostat', 384, 205, 34, 34, 'hvac:8', 'hvac/tstat', 'Follow the dashed line: this one runs VAV-1-1, which feeds two rooms. That is why Exam 101 has no thermostat of its own.'],
      ['Exhaust grille and fan', 635, 146, 86, 40, 'hvac:1', 'hvac/exhaust', 'E means exhaust. The round duct goes up to EF-1 on the roof. If the toilet room smells, check that fan.'],
      ['Detail bubble', 890, 232, 40, 40, 'basics:4', '', 'Go to detail 3 on sheet M501 to see how the unit is hooked up.']
    ] };
  S.plumbing = { no: 'P-101', title: 'PLUMBING PLAN', color: 'var(--c-plumb)', note: '1. SAN PIPE IS BELOW THE FLOOR. WATER PIPE IS ABOVE THE CEILING.',
    art:
      '<g class="cw">' + p('M940 150H790V302H222V142M222 156H246V142M790 215H848M414 302V142M580 302V194M580 210H648V107M606 302V402') + '</g>' +
      '<g class="hw">' + p('M870 237V318H240V142M240 168H214V142M407 318V142M586 318V194M614 318V402') + '</g>' +
      '<g class="hr">' + p('M250 318V334H890V226') + '</g>' +
      p('M205 278H940M205 278V130H211M256 278V130H249M425 278V142M595 278V182H589M598 278V402M662 278V107M625 278V240M825 278V262', 'sn') + p('M676 278V206', 'h') +
      o(676, 196, 10, 'f') + t(716, 200, '3" VTR', 's') + p('M205 278H192') + o(186, 278, 6, 'f') + t(172, 265, 'FCO') +
      valve(912, 150) + t(912, 135, 'MAIN') + r(828, 137, 48, 26, 'f') + t(852, 155, 'BFP') +
      o(870, 215, 22, 'f') + t(870, 220, 'WH-1') + r(858, 248, 24, 18, 'f') + t(870, 262, 'MV') +
      valve(700, 302, 1) + p('M752 327V341M768 327V341M752 341L768 327', 'k') +
      lab(330, 302, 'CW') + lab(330, 318, 'HW') + lab(500, 334, 'HWR') + lab(320, 278, '4" SAN') +
      r(613, 218, 24, 24, 'f') + o(625, 230, 9) + t(645, 252, 'FD') + r(813, 240, 24, 24, 'f') + o(825, 252, 9) + t(800, 257, 'FD') +
      p('M640 113h16M640 119h16') + t(630, 121, 'FV', 's'),
    items: [
      ['Main water shutoff', 912, 148, 44, 40, 'plumbing:5', 'plumbing/main', 'The first valve after the water comes in. This one stops water to the whole floor. Know where it is before you need it.'],
      ['Backflow preventer', 852, 150, 54, 34, 'tag:BFP', 'plumbing/backflow', 'BFP keeps building water from flowing back to the city main. It needs a certified test on a schedule.'],
      ['Water heater', 870, 215, 50, 48, 'tag:WH-1', 'plumbing/wh', 'WH-1. Cold comes in, hot goes out, and the return line comes back. Look up WH-1 in the plumbing schedule for the size and fuel.'],
      ['Mixing valve', 870, 257, 32, 22, 'tag:MV', 'plumbing/mix', 'Blends hot and cold to a safe temperature. If every tap on the floor is too hot or too cool, look here.'],
      ['Cold water', 330, 301, 60, 15, 'plumbing:0', '', 'Follow it back to the right and it ends at the main shutoff.'],
      ['Hot water', 330, 318, 60, 15, 'plumbing:1', '', 'Follow it back to the right and it ends at the water heater.'],
      ['Hot water return', 500, 335, 80, 16, 'plumbing:2', '', 'Brings unused hot water back to the heater. If taps take a long time to get hot, check this loop and its pump.'],
      ['Ball valve', 700, 299, 36, 28, 'plumbing:6', 'plumbing/iso', 'Shuts off cold water to the rooms on the left and leaves the mechanical room on. A smaller shutdown than the main.'],
      ['Check valve', 760, 334, 34, 22, 'plumbing:8', '', 'Lets the return water flow one way only, toward the heater.'],
      ['Drain line', 320, 278, 80, 18, 'plumbing:3', '', '4 inch drain under the floor. Everything on this sheet drains to the right. A clog on the right backs up every fixture to its left.'],
      ['Floor cleanout', 182, 274, 40, 34, 'plumbing:10', '', 'FCO is the way into the drain for a snake. This one is at the far end, so you can work toward the clog.'],
      ['Floor drain', 625, 232, 36, 36, 'plumbing:9', 'plumbing/drains', 'If the toilet room smells like sewer, pour water in here first. The trap may be dry.'],
      ['Flush valve', 640, 114, 40, 34, 'tag:FV', 'plumbing/flush', 'FV marks a flush valve on the toilet. It feeds from the cold water line.'],
      ['Vent through roof', 676, 192, 44, 40, 'plumbing:4', '', 'The dashed line is a vent. VTR means it goes out the roof. If it is blocked, drains gurgle and traps lose their water.']
    ] };
  S.electrical = { no: 'E-101', title: 'LIGHTING AND POWER PLAN', color: 'var(--c-elec)', note: '1. SHADED LIGHTS ARE ON EMERGENCY POWER.',
    art:
      p('M169 180Q230 222 291 180M339 180Q400 222 461 180M509 185Q536 196 536 230M529 220L536 232L543 221M164 430H226M140 442V498M250 442V498M224 320H426M474 320H616M664 320H826') + t(534, 247, 'LP1-5') +
      light(145, 180, 'A') + light(315, 180, 'A') + light(485, 180, 'A') + light(630, 210, 'B') + light(140, 430, 'A') + light(250, 430, 'A') + light(140, 510, 'A') + light(250, 510, 'A') + light(405, 430, 'A') + light(200, 320, 'C') + light(450, 320, '', 1) + light(640, 320, 'C') + light(850, 320, '', 1) + light(745, 400, '', 1) + light(870, 450, 'C') + light(770, 230, 'C') +
      [[170, 283], [340, 283], [510, 283], [630, 283], [850, 283], [390, 368], [550, 368], [660, 368], [870, 368]].map(function (s) { return t(s[0], s[1], 'S', 'ss'); }).join('') +
      plug(74, 160) + plug(335, 84) + plug(556, 140) + plug(316, 480) + plug(466, 450, 1) + plug(214, 164) + t(197, 158, 'GFI', 's') + plug(584, 212) + t(585, 236, 'GFI', 's') + plug(926, 480) +
      o(776, 320, 10, 'f') + p('M769 313l14 14M783 313l-14 14M776 332v12M771 339l5 6l5-6') +
      o(84, 465, 10, 'f') + p('M77 458l14 14M91 458l-14 14M74 465H62M68 460l-6 5l6 5') +
      r(484, 415, 12, 50, 'x') + t(516, 444, 'LP1') + r(562, 415, 24, 34, 'f') + t(574, 437, 'T1') + r(484, 480, 12, 40, 'x') + t(516, 504, 'DP1') +
      r(790, 128, 26, 24, 'f') + p('M795 146l16-12') + p('M816 140H846') + tag(860, 140, 'M', 14) + t(860, 172, 'AHU-1') + t(803, 168, '60A', 's') +
      o(690, 246, 9, 'f') + t(690, 250.5, 'J') + p('M699 246H746'),
    items: [
      ['Lighting panel', 500, 440, 50, 56, 'electrical:7', 'electrical/panel', 'LP1 feeds the lights and outlets on this floor. Its schedule lists each circuit by number. Compare it with the card inside the panel door.'],
      ['Transformer', 574, 432, 36, 44, 'oneline:4', 'electrical/xfmr', 'T1 lowers the voltage for LP1. It runs warm and hums. Keep boxes off it and clear around it. Drawn as a labeled box on this sheet.'],
      ['Home run', 535, 232, 46, 40, 'electrical:8', '', 'The arrow means the wire goes back to the panel. LP1-5 is panel LP1, circuit 5. All three exam room lights are on it.'],
      ['Ceiling light', 315, 180, 54, 30, 'electrical:3', 'electrical/lighting', 'Type A. Look up A in the fixture schedule to order the right lamp, driver or cover.'],
      ['Emergency light', 450, 320, 54, 30, 'electrical:4', 'electrical/lighting', 'Shaded means emergency power. Test these on schedule. They light the way out when the power fails.'],
      ['Light switch', 340, 278, 30, 30, 'electrical:2', '', 'S is a switch. It is just inside the door in Exam 102.'],
      ['Outlet', 335, 84, 34, 34, 'electrical:0', '', 'A circle with two lines through it is a normal two-plug outlet.'],
      ['Four-plug outlet', 466, 450, 34, 34, 'electrical:1', '', 'Two outlets in one box, here for the reception desk.'],
      ['GFCI outlet', 206, 162, 42, 34, 'electrical:0', 'electrical/gfci', 'GFI or GFCI by a sink. If it is dead, press reset. If it trips again, find out why before you reset it again.'],
      ['Exit sign', 776, 326, 34, 42, 'electrical:5', 'fire/exit', 'The arrow points toward the stair door. That is the way the sign should point in the field.'],
      ['Junction box', 690, 246, 28, 28, 'electrical:6', '', 'J is a box where wires join. It must stay covered and easy to reach.'],
      ['Disconnect switch', 803, 146, 36, 44, 'electrical:10', 'electrical/disc', 'The shutoff for AHU-1. Your lock goes here. Then test that power is really off before you touch anything.'],
      ['Motor', 860, 142, 40, 40, 'electrical:9', '', 'The fan motor in AHU-1. The HVAC sheet shows the same unit in the same spot.']
    ] };
  var heads = [[145, 125], [145, 235], [315, 125], [315, 235], [485, 125], [485, 235], [630, 125], [630, 225], [810, 120], [810, 230], [140, 410], [140, 500], [270, 410], [270, 500], [405, 420], [405, 500], [535, 480], [640, 460]];
  S.fire = { no: 'FP-101', title: 'FIRE ALARM AND SPRINKLER PLAN', color: 'var(--c-fire)', note: '1. CALL THE MONITORING COMPANY BEFORE ANY TEST OR SHUTDOWN.',
    art:
      p('M905 520V308H145M145 308V125M315 308V125M485 308V125M630 308V125M810 308V120M140 308V500M145 308H140M270 308V500M405 308V500M535 308V480M640 308V460M870 308V440M965 535H905') +
      heads.concat([[870, 440], [215, 308], [360, 308], [560, 308], [740, 308]]).map(function (h) { return o(h[0], h[1], 5.5, 'f'); }).join('') + lab(450, 308, '4"') +
      o(905, 535, 13, 'f') + t(884, 512, 'RISER', 's') + r(876, 462, 24, 17, 'f') + t(888, 475, 'FS') + r(910, 462, 24, 17, 'f') + t(922, 475, 'TS') + p('M900 470H910') +
      p('M965 535l12-10M965 535l12 10M974 520l7 9M981 541l-7 9') + t(972, 512, 'FDC') +
      r(484, 398, 46, 24, 'f') + t(507, 415, 'FACP') + r(64, 500, 34, 22, 'f') + t(81, 516, 'FAA') +
      r(66, 410, 20, 20, 'f') + t(76, 425, 'F') + r(756, 356, 20, 20, 'f') + t(766, 371, 'F') +
      [[250, 339], [590, 339], [316, 525], [468, 480]].map(function (h) { return r(h[0] - 13, h[1] - 9, 26, 18, 'f') + t(h[0], h[1] + 4.5, 'HS'); }).join('') +
      tag(180, 328, 'S') + tag(690, 328, 'S') + tag(555, 450, 'S') + tag(200, 455, 'S') + tag(890, 250, 'H') + tag(740, 190, 'DD', 13) + t(740, 218, 'IN DUCT', 's') +
      r(420, 335, 30, 14, 'f') + t(435, 346, 'FE') +
      p('M694 354V566M796 354V566') + t(709, 520, '2 HR', 't', -90) + t(742, 408, 'RATED DOOR', 's'),
    items: [
      ['Fire alarm panel', 507, 410, 54, 32, 'fire:0', 'fire/facp', 'FACP is the main panel. Read it before you reset it, and write down what it says.'],
      ['Annunciator', 81, 511, 44, 32, 'tag:FAA', '', 'FAA is the small display by the front door. It shows firefighters where the alarm is. The main panel is in the electrical room.'],
      ['Pull station', 766, 366, 30, 30, 'fire:3', 'fire/pull', 'F by the stair door. You will usually find one near each way out.'],
      ['Horn and strobe', 250, 339, 34, 24, 'fire:4', 'fire/notify', 'HS makes noise and flashes. Nothing should block it from view.'],
      ['Smoke detector', 690, 328, 30, 30, 'fire:1', 'fire/detectors', 'S in a circle. Cover or bag it only with approval, and take the cover off when the dusty work is done.'],
      ['Heat detector', 890, 250, 30, 30, 'fire:2', 'fire/detectors', 'H is used in the mechanical room, where dust or steam could set off a smoke detector.'],
      ['Duct smoke detector', 740, 196, 50, 50, 'fire:1', 'fire/detectors', 'DD sits on the supply duct from AHU-1. If it goes off, it can shut the unit down. So a dead unit can really be a fire alarm problem.'],
      ['Sprinkler head', 315, 125, 28, 28, 'fire:5', 'fire/heads', 'Each small circle is a head. Do not paint it, hang things on it, or stack boxes close under it.'],
      ['Sprinkler riser', 905, 532, 44, 48, 'tag:RISER', 'fire/riser', 'The pipe and control valve that feed every head on this sheet. The valve must stay open unless the shutdown is approved.'],
      ['Flow and tamper switch', 905, 470, 66, 28, 'fire:6', 'fire/riser', 'FS sees water moving. TS sees the valve being turned. Moving either one sends a signal.'],
      ['Fire department connection', 972, 530, 30, 50, 'fire:7', 'fire/fdc', 'On the outside wall, where the fire truck hooks up. Keep it clear, with its caps on.'],
      ['Fire extinguisher', 435, 342, 40, 24, 'tag:FE', 'fire/ext', 'FE, or FEC when it is in a cabinet. Check that the real one is where the drawing says.'],
      ['Rated wall and door', 730, 384, 72, 60, 'fire:8', 'fire/doors', 'The stair has a 2-hour wall. Any hole you make must be sealed with a listed firestop system. The door must close and latch by itself.']
    ] };
  // The HVAC sheet again, as a cutaway: real heights instead of flat lines.
  function X(x, y) { return Math.round((x - y) * 0.6 + 380); }
  function Y(x, y, z) { return Math.round((x + y) * 0.32 - z * 0.9 + 95); }
  function pt(x, y, z) { return X(x, y) + ' ' + Y(x, y, z); }
  function face(a, c) { return '<path class="' + c + '" d="M' + a.map(function (q) { return pt(q[0], q[1], q[2]); }).join('L') + 'Z"/>'; }
  function box(x, y, z, w, d, h, c) {
    var X2 = x + w, Y2 = y + d, Z2 = z + h;
    return '<g class="' + c + '">' + face([[x, Y2, z], [X2, Y2, z], [X2, Y2, Z2], [x, Y2, Z2]], 's1') + face([[X2, y, z], [X2, Y2, z], [X2, Y2, Z2], [X2, y, Z2]], 's2') + face([[x, y, Z2], [X2, y, Z2], [X2, Y2, Z2], [x, Y2, Z2]], 's3') + '</g>';
  }
  function tx(x, y, z, s, c) { return '<text class="' + (c || 'n') + '" x="' + X(x, y) + '" y="' + Y(x, y, z) + '" text-anchor="middle">' + s + '</text>'; }
  function drop(x, y) { return '<path class="dr" d="M' + pt(x, y, 104) + 'L' + pt(x, y, 86) + '"/>' + box(x - 13, y - 13, 82, 26, 26, 4, 'i-sup'); }
  var slab = face([[60, 70, 0], [940, 70, 0], [940, 570, 0], [60, 570, 0]], 'fl');
  var shell =
    face([[60, 70, 0], [940, 70, 0], [940, 70, 80], [60, 70, 80]], 'wl') + face([[60, 70, 0], [60, 570, 0], [60, 570, 80], [60, 70, 80]], 'wl') +
    [[230, 70, 290], [400, 70, 290], [570, 70, 290], [690, 70, 290], [330, 350, 570], [480, 350, 570], [590, 350, 570], [690, 350, 570], [800, 350, 570]].map(function (w) { return face([[w[0], w[1], 0], [w[0], w[2], 0], [w[0], w[2], 30], [w[0], w[1], 30]], 'wi'); }).join('') +
    [[60, 180], [220, 350], [390, 520], [560, 640], [680, 860], [900, 940]].map(function (w) { return face([[w[0], 290, 0], [w[1], 290, 0], [w[1], 290, 30], [w[0], 290, 30]], 'wi'); }).join('') +
    [[60, 90], [170, 340], [380, 500], [540, 610], [650, 710], [750, 820], [860, 940]].map(function (w) { return face([[w[0], 350, 0], [w[1], 350, 0], [w[1], 350, 30], [w[0], 350, 30]], 'wi'); }).join('') +
    [[165, 262, 'EXAM 101'], [320, 255, 'EXAM 102'], [490, 255, 'EXAM 103'], [625, 255, 'TOILET'], [270, 555, 'WAITING'], [425, 540, 'RECEPTION'], [745, 480, 'STAIR'], [870, 480, 'STORAGE']].map(function (q) { return tx(q[0], q[1], 0, q[2]); }).join('');
  var iso = slab + shell +
    [[90, 220], [260, 160], [430, 170], [100, 400], [450, 420]].map(function (q) { return box(q[0] - 12, q[1] - 12, 80, 24, 24, 4, 'i-brs'); }).join('') +
    box(596, 134, 80, 24, 24, 4, 'i-brs') + box(650, 134, 80, 24, 24, 4, 'i-brs') + box(608, 140, 96, 54, 12, 10, 'i-brs') + box(630, 140, 106, 12, 12, 24, 'i-brs') +
    drop(145, 135) + box(139, 147, 100, 12, 43, 10, 'i-flex') + drop(317, 125) + box(311, 137, 100, 12, 43, 10, 'i-flex') + drop(487, 125) + box(481, 137, 100, 12, 43, 10, 'i-flex') +
    box(139, 190, 98, 185, 12, 14, 'i-sup') + box(310, 180, 98, 14, 48, 14, 'i-sup') + box(480, 180, 98, 14, 48, 14, 'i-sup') +
    box(800, 105, 0, 110, 70, 78, 'i-ahu') + box(730, 126, 98, 130, 28, 16, 'i-sup') + box(832, 126, 78, 28, 28, 20, 'i-sup') + box(730, 154, 98, 28, 150, 16, 'i-sup') + box(726, 284, 95, 36, 10, 23, 'i-vav') +
    box(290, 228, 94, 54, 30, 22, 'i-vav') + box(460, 228, 94, 54, 30, 22, 'i-vav') + box(312, 258, 98, 10, 50, 12, 'i-sup') + box(482, 258, 98, 10, 46, 12, 'i-sup') +
    box(100, 308, 98, 300, 18, 14, 'i-sup') + box(258, 188, 96, 8, 16, 20, 'i-pan') + box(400, 304, 98, 358, 26, 16, 'i-sup') +
    box(222, 326, 98, 10, 46, 12, 'i-sup') + box(200, 372, 94, 54, 30, 22, 'i-vav') + box(220, 402, 98, 14, 38, 14, 'i-sup') + box(130, 440, 98, 286, 12, 14, 'i-sup') +
    [136, 270, 410].map(function (x) { return box(x - 6, 452, 100, 12, 35, 10, 'i-flex') + drop(x, 500); }).join('') +
    [[384, 205, 317, 243], [554, 205, 487, 243], [318, 418, 227, 387]].map(function (q) { return '<path class="i-ct" d="M' + pt(q[0], q[1], 45) + 'L' + pt(q[0], q[1], 105) + 'L' + pt(q[2], q[3], 105) + '"/><circle class="i-t" cx="' + X(q[0], q[1]) + '" cy="' + Y(q[0], q[1], 45) + '" r="8"/><text class="i-tt" x="' + X(q[0], q[1]) + '" y="' + (Y(q[0], q[1], 45) + 4) + '" text-anchor="middle">T</text>'; }).join('') +
    tx(870, 118, 112, 'AHU-1', 'lb') + tx(345, 262, 76, 'VAV-1-1', 'lb') + tx(470, 235, 126, 'VAV-1-2', 'lb') + tx(212, 378, 126, 'VAV-1-3', 'lb') + tx(580, 296, 122, 'MAIN DUCT', 'lb') + tx(770, 290, 128, 'FIRE DAMPER', 'lb') + tx(640, 140, 142, 'TO EF-1', 'lb') + tx(90, 200, 100, 'RETURN', 'lb');
  // Helpers for the other three views. low() sorts things on the floor and walls back to front.
  function pipe(pts, c) { var d = 'M' + pts.map(function (q) { return pt(q[0], q[1], q[2]); }).join('L'); return '<path class="pe" d="' + d + '"/><path class="pi ' + c + '" d="' + d + '"/>'; }
  function dot(x, y, z, q, c) { return '<circle class="' + c + '" cx="' + X(x, y) + '" cy="' + Y(x, y, z) + '" r="' + q + '"/>'; }
  function let3(x, y, z, l, c) { return dot(x, y, z, 9, c) + '<text class="i-tt" x="' + X(x, y) + '" y="' + (Y(x, y, z) + 4) + '" text-anchor="middle">' + l + '</text>'; }
  function tank(x, y, q, h, c) { var a = X(x, y), b = Y(x, y, 0), u = Y(x, y, h), w = Math.round(q * 0.85), v = Math.round(q * 0.45), e = 'A' + w + ' ' + v + ' 0 0 '; return '<g class="' + c + '"><path class="s1" d="M' + (a - w) + ' ' + u + 'V' + b + e + '0 ' + (a + w) + ' ' + b + 'V' + u + 'Z"/><ellipse class="s3" cx="' + a + '" cy="' + u + '" rx="' + w + '" ry="' + v + '"/></g>'; }
  function low(list) { return list.map(function (b) { return [b[0] + b[3] / 2 + b[1] + b[4] / 2, b[7] || box.apply(null, b)]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (q) { return q[1]; }).join(''); }
  function at(x, y, svg) { return [x, y, 0, 0, 0, 0, '', svg]; }
  var AHU = [800, 105, 0, 110, 70, 78, 'i-ahu'];

  S.plumbing.iso =
    pipe([[205, 278, -30], [940, 278, -30]], 'p-san big') +
    [[205, 130], [256, 130], [425, 130], [595, 182], [662, 94]].map(function (q) { return pipe([[q[0], q[1], -30], [q[0], 278, -30]], 'p-san'); }).join('') + pipe([[598, 278, -30], [598, 415, -30]], 'p-san') +
    pipe([[186, 278, 0], [186, 278, -30], [205, 278, -30]], 'p-san') + pipe([[625, 230, 0], [625, 230, -30], [625, 278, -30]], 'p-san') + pipe([[825, 252, 0], [825, 252, -30], [825, 278, -30]], 'p-san') +
    slab.replace('"fl"', '"fl see"') + shell +
    [[186, 278], [625, 230], [825, 252]].map(function (q) { return '<ellipse class="i-fd" cx="' + X(q[0], q[1]) + '" cy="' + Y(q[0], q[1], 0) + '" rx="8" ry="4.5"/>'; }).join('') +
    [[205, 130], [256, 130], [425, 130], [595, 182], [598, 415]].map(function (q) { return '<path class="pd" d="M' + pt(q[0], q[1], 28) + 'L' + pt(q[0], q[1], 0) + '"/>'; }).join('') +
    low([[211, 118, 28, 17, 24, 7, 'i-fix'], [232, 118, 28, 17, 24, 7, 'i-fix'], [402, 118, 28, 17, 24, 7, 'i-fix'], [572, 170, 28, 17, 24, 7, 'i-fix'], [636, 74, 0, 24, 30, 16, 'i-fix'], [594, 402, 0, 26, 26, 12, 'i-fix'],
      at(870, 215, tank(870, 215, 22, 60, 'i-ahu')), [828, 140, 34, 40, 16, 14, 'i-brs'], [903, 143, 34, 16, 14, 16, 'i-vav']]) +
    '<path class="pv" d="M' + pt(676, 196, 0) + 'L' + pt(676, 196, 122) + '"/>' +
    pipe([[940, 150, 41], [919, 150, 41]], 'p-cw') + pipe([[903, 150, 41], [868, 150, 41]], 'p-cw') + pipe([[828, 150, 41], [790, 150, 41], [790, 150, 98], [790, 302, 98], [222, 302, 98], [222, 150, 98], [222, 130, 98], [222, 130, 35]], 'p-cw') +
    pipe([[790, 215, 98], [862, 215, 98], [862, 215, 62]], 'p-cw') + pipe([[222, 156, 98], [246, 156, 98], [246, 130, 98], [246, 130, 35]], 'p-cw') + pipe([[414, 302, 98], [414, 130, 98], [414, 130, 35]], 'p-cw') + pipe([[580, 302, 98], [580, 182, 98], [580, 182, 35]], 'p-cw') + pipe([[580, 210, 98], [648, 210, 98], [648, 84, 98], [648, 84, 16]], 'p-cw') + pipe([[606, 302, 98], [606, 410, 98], [606, 410, 12]], 'p-cw') +
    pipe([[878, 215, 62], [878, 215, 98], [870, 237, 98], [870, 318, 98], [240, 318, 98], [240, 130, 98], [240, 130, 35]], 'p-hw') + pipe([[240, 168, 98], [214, 168, 98], [214, 130, 98], [214, 130, 35]], 'p-hw') + pipe([[407, 318, 98], [407, 130, 98], [407, 130, 35]], 'p-hw') + pipe([[586, 318, 98], [586, 182, 98], [586, 182, 35]], 'p-hw') + pipe([[614, 318, 98], [614, 418, 98], [614, 418, 12]], 'p-hw') +
    pipe([[250, 318, 98], [250, 334, 98], [890, 334, 98], [890, 226, 98], [890, 226, 14]], 'p-hr') + box(861, 252, 92, 18, 14, 12, 'i-brs') + box(692, 296, 94, 16, 12, 10, 'i-vav') + box(792, 328, 94, 16, 12, 10, 'i-brs') + box(643, 79, 14, 10, 10, 12, 'i-brs') +
    tx(912, 118, 64, 'MAIN SHUTOFF', 'lb') + tx(838, 112, 62, 'BFP', 'lb') + tx(905, 250, 30, 'WH-1', 'lb') + tx(895, 285, 104, 'MV', 'lb') + tx(686, 196, 128, 'VENT', 'lb') + tx(760, 300, -50, 'DRAIN UNDER FLOOR', 'lb') + tx(150, 300, -10, 'CLEANOUT', 'lb') + tx(480, 270, 110, 'WATER PIPES', 'lb');

  function lamp(x, y, em) { return box(x - 24, y - 12, 80, 48, 24, 4, em ? 'i-em' : 'i-lt'); }
  function wire(pts) { return pipe(pts, 'p-el'); }
  S.electrical.iso = slab + shell +
    low([AHU, [482, 415, 26, 10, 42, 40, 'i-pan'], [482, 480, 26, 10, 36, 40, 'i-pan'], [562, 415, 0, 24, 34, 30, 'i-ahu'],
      [62, 155, 16, 4, 10, 8, 'i-out'], [330, 72, 16, 10, 4, 8, 'i-out'], [564, 135, 16, 4, 10, 8, 'i-out'], [324, 475, 16, 4, 10, 8, 'i-out'], [472, 442, 16, 4, 18, 8, 'i-out'], [226, 158, 40, 4, 10, 8, 'i-out'], [573, 206, 40, 4, 10, 8, 'i-out'], [934, 475, 16, 4, 10, 8, 'i-out']]
      .concat([[170, 284], [340, 284], [510, 284], [630, 284], [850, 284], [390, 352], [550, 352], [660, 352], [870, 352]].map(function (q) { return [q[0] - 4, q[1], 30, 8, 4, 12, 'i-out']; }))) +
    wire([[145, 180, 96], [485, 180, 96], [536, 180, 96], [536, 335, 96], [488, 335, 96], [488, 430, 96], [488, 430, 66]]) + wire([[200, 320, 96], [850, 320, 96]]) + wire([[250, 510, 96], [250, 430, 96], [140, 430, 96], [140, 510, 96]]) + wire([[690, 246, 96], [770, 246, 96], [770, 230, 96]]) +
    [[145, 180], [315, 180], [485, 180], [630, 210], [770, 230], [200, 320], [450, 320, 1], [640, 320], [850, 320, 1], [745, 400, 1], [140, 430], [250, 430], [405, 430], [870, 450], [140, 510], [250, 510]].map(function (q) { return lamp(q[0], q[1], q[2]); }).join('') +
    box(812, 176, 34, 20, 6, 24, 'i-vav') + box(684, 240, 92, 12, 12, 9, 'i-pan') + box(764, 334, 68, 26, 4, 12, 'i-ex') + box(66, 452, 68, 4, 26, 12, 'i-ex') +
    tx(520, 440, 44, 'LP1', 'lb') + tx(500, 545, 40, 'DP1', 'lb') + tx(598, 445, 30, 'T1', 'lb') + tx(560, 235, 112, 'HOME RUN', 'lb') + tx(790, 370, 62, 'EXIT', 'lb') + tx(822, 215, 14, 'DISCONNECT', 'lb') + tx(690, 246, 116, 'J-BOX', 'lb') + tx(450, 320, 108, 'EMERGENCY LIGHT', 'lb') + tx(860, 118, 96, 'AHU-1', 'lb');

  function head3(x, y) { return pipe([[x, y, 104], [x, y, 86]], 'p-fi') + dot(x, y, 84, 4.5, 'i-hd'); }
  S.fire.iso = slab + shell +
    face([[690, 350, 0], [690, 570, 0], [690, 570, 80], [690, 350, 80]], 'i-rate') + face([[690, 350, 0], [710, 350, 0], [710, 350, 80], [690, 350, 80]], 'i-rate') + face([[750, 350, 0], [800, 350, 0], [800, 350, 80], [750, 350, 80]], 'i-rate') + face([[710, 350, 0], [750, 350, 0], [750, 350, 66], [710, 350, 66]], 'i-door') +
    low([AHU, [482, 396, 34, 8, 30, 26, 'i-vav'], [62, 498, 38, 5, 24, 16, 'i-vav'], [64, 408, 34, 5, 12, 14, 'i-vav'], [760, 352, 34, 12, 5, 14, 'i-vav'], [428, 342, 14, 12, 7, 24, 'i-vav'],
      [240, 342, 64, 18, 5, 12, 'i-out'], [580, 342, 64, 18, 5, 12, 'i-out'], [322, 515, 64, 5, 18, 12, 'i-out'], [470, 470, 64, 5, 18, 12, 'i-out']]) +
    face([[800, 350, 0], [800, 570, 0], [800, 570, 80], [800, 350, 80]], 'i-rate') +
    box(730, 126, 98, 70, 28, 16, 'i-flex') + box(730, 154, 98, 28, 80, 16, 'i-flex') +
    pipe([[965, 535, 24], [905, 535, 24]], 'p-fi') + pipe([[905, 535, 0], [905, 535, 104], [905, 308, 104], [140, 308, 104]], 'p-fi big') + box(897, 527, 40, 16, 16, 12, 'i-brs') + box(897, 527, 64, 16, 16, 12, 'i-brs') + dot(965, 535, 24, 7, 'i-hd') +
    [[145, 125, 308], [315, 125, 308], [485, 125, 308], [630, 125, 308], [810, 120, 308], [140, 308, 500], [270, 308, 500], [405, 308, 500], [535, 308, 480], [640, 308, 460], [870, 308, 440]].map(function (q) { return pipe([[q[0], q[1], 104], [q[0], q[2], 104]], 'p-fi'); }).join('') +
    heads.concat([[870, 440], [215, 308], [360, 308], [560, 308], [740, 308]]).map(function (h) { return head3(h[0], h[1]); }).join('') +
    let3(180, 328, 80, 'S', 'i-t') + let3(690, 328, 80, 'S', 'i-t') + let3(555, 450, 80, 'S', 'i-t') + let3(200, 455, 80, 'S', 'i-t') + let3(890, 250, 80, 'H', 'i-t') + let3(750, 190, 106, 'D', 'i-t') +
    tx(505, 440, 14, 'FACP', 'lb') + tx(105, 525, 30, 'FAA', 'lb') + tx(870, 560, 10, 'RISER', 'lb') + tx(945, 520, 62, 'FS / TS', 'lb') + tx(965, 560, 4, 'FDC', 'lb') + tx(745, 470, 40, '2 HR STAIR', 'lb') + tx(560, 290, 118, 'SPRINKLER MAIN', 'lb') + tx(765, 165, 128, 'DUCT DETECTOR', 'lb') + tx(420, 345, 48, 'FE', 'lb');

  S.hvac.say = 'The main duct runs above the hallway ceiling, VAV boxes branch off it, and soft duct drops to each diffuser. Return grilles and exhaust are gold.';
  S.plumbing.say = 'Water pipes run above the ceiling and drop inside the walls. Blue is cold, red is hot, orange is the hot water return. The green drain is under the floor, which is why you need the cleanout to reach it.';
  S.electrical.say = 'The home run is the arrow on the flat sheet. Here you can see the wire go back to panel LP1. Orange lights are on emergency power. The path of the wire is only an example, because flat drawings rarely show the real route.';
  S.fire.say = 'One riser feeds the main above the hallway, and branches drop to each head. The red walls are the 2-hour stair. FS and TS sit on the riser. The letters mark smoke (S), heat (H) and duct (D) detectors.';
  S.hvac.see = 'the air handler, main duct, three VAV boxes, flexible ducts and diffusers';
  S.plumbing.see = 'the main shutoff, water heater, water pipes above the ceiling and drain under the floor';
  S.electrical.see = 'panels, lights, switches, outlets and the home run back to panel LP1';
  S.fire.see = 'the sprinkler riser, main and heads, the alarm panel, detectors and the rated stair';
  // Where to tap on each 3D view: same order as items. [x, y, height off the floor, width, height]. 0 = only on the flat sheet.
  var HIT = {
    hvac: [[855, 140, 39, 116, 118], [744, 290, 106, 44, 34], [580, 317, 118, 70, 44], [317, 243, 102, 58, 40], [317, 125, 82, 38, 34], [90, 220, 82, 36, 34], [145, 169, 105, 36, 34], [263, 196, 108, 34, 32], [384, 205, 45, 34, 34], [635, 146, 96, 74, 50], 0],
    plumbing: [[911, 150, 42, 36, 36], [848, 150, 41, 36, 34], [870, 215, 30, 48, 58], [870, 259, 98, 34, 30], [330, 302, 98, 44, 36], [480, 318, 98, 44, 36], [640, 334, 98, 44, 36], [700, 302, 99, 34, 34], [800, 334, 99, 34, 34], [760, 278, -30, 44, 34], [186, 278, 0, 36, 34], [625, 230, 0, 34, 34], [648, 84, 18, 36, 36], [676, 196, 70, 34, 60]],
    electrical: [[487, 425, 53, 42, 40], [574, 432, 15, 40, 40], [536, 260, 96, 44, 36], [315, 180, 82, 50, 34], [450, 320, 82, 54, 34], [340, 286, 36, 34, 36], [335, 74, 20, 34, 34], [467, 458, 18, 34, 34], [228, 163, 44, 34, 34], [777, 336, 74, 36, 36], [690, 246, 96, 36, 34], [822, 179, 46, 34, 40], [865, 140, 50, 60, 90]],
    fire: [[486, 411, 37, 40, 36], [64, 510, 46, 36, 36], [766, 354, 41, 34, 36], [249, 344, 70, 34, 34], [690, 328, 80, 34, 34], [890, 250, 80, 34, 34], [750, 190, 106, 60, 44], [315, 125, 84, 34, 34], [905, 535, 8, 34, 34], [905, 535, 64, 36, 40], [965, 535, 24, 34, 34], [438, 341, 37, 36, 30], [745, 460, 40, 80, 60]]
  };
  Object.keys(HIT).forEach(function (k) {
    S[k].hits = HIT[k].map(function (h) { return h && [X(h[0], h[1]), Y(h[0], h[1], h[2]), h[3], h[4]]; });
  });
  S.hvac.iso = iso;
  window.TG_PLANS.floor = {
    iso: iso, base: base, order: ['hvac', 'plumbing', 'electrical', 'fire'], sheets: S };
})();
