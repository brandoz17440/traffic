/* Offence and power library.
   Every figure below was transcribed from the reprints held in the project (see About screen).
   PU = penalty unit = $50 (Road Traffic (Administration) Act 2008 s 7).
   pen rows: l = label, min/max = fine in PU, imp = imprisonment, disq = licence disqualification.
   mp = modified penalty (infringement) in PU, with its source. dp = demerit points. */
(function () {
  const M = (n) => n + ' months';

  const OFF = {
    /* ───────────── DRIVER LICENCE ───────────── */
    rta49_a: {
      w: [["rta:49", "(1)"]], defs: ["drive", "road", "motorVehicle", "adl", "s49_3"],
      ref: 'rta:49', cite: 'RTA s 49(1)(a)', cat: 'licence',
      title: 'Driving while not authorised (s 49(3) does not apply)',
      when: 'Drives a motor vehicle on a road while not authorised under RT(AD)A Pt 2, and none of s 49(3)(a)–(d) applies. Covers never held a licence, licence expired, licence surrendered, wrong class.',
      pen: [{ l: 'First offence', max: 6 }, { l: 'Subsequent offence', max: 12 }],
      mp: 2, mpSrc: 'RT(A)R r 23 (not novice type 1A night/passenger; s 49(3) not applying)',
      notes: [
        'Defence: driven under regulations referred to in RT(AD)A s 11(1), or under a s 49A necessity permit (s 49(2)).',
        'Not an impounding offence: the s 78A definition covers s 49(3)(a), (b), (ca), (c) and (da) only.',
        'Never held a licence, or wrong class, is a circumstance of aggravation for other Div 1 driving offences (s 49AB(1)(aa), (ac)).'
      ]
    },
    rta49_novice: {
      w: [["rta:49", "(1)"], ["adr:10", "(2)"], ["adr:11", "(3)"]], defs: ["novice1a", "experienced", "family", "employment"],
      ref: 'rta:49', cite: 'RTA s 49(1)(a): novice (type 1A)', cat: 'licence',
      title: 'Novice (type 1A) driving outside night or passenger restriction',
      when: 'Red-P driver (novice type 1A) drives between midnight and 5 am without an r 10 exemption, or carries more than 1 passenger without an r 11 exemption. The licence does not authorise that driving.',
      pen: [{ l: 'First offence', max: 6 }, { l: 'Subsequent offence', max: 12 }],
      mp: 4, mpSrc: 'RT(A)R r 23',
      dp: { n: 2, src: 'RT(AD)R r 65 (first offence)' },
      notes: ['The CEO may issue a permit for a novice (type 1A) found driving between midnight and 5 am, having regard to location and safety (RT(AD)R r 57(3)).']
    },
    rta49_3: {
      w: [["rta:49", "(1)"], ["rta:49", "(3)"]], defs: ["s49_3", "impLic"],
      ref: 'rta:49', cite: 'RTA s 49(1)(a) + s 49(3)(a), (b), (ca), (c) or (da)', cat: 'licence',
      title: 'Driving while refused, disqualified, cancelled, suspended or interlock-restricted',
      when: 's 49(3)(a) applied and refused; (b) disqualified (not fines enforcement); (ca) held a licence that ceased other than by surrender, expiry or fines enforcement; (c) authority to drive suspended (not fines enforcement); (da) alcohol offender prescribed by RT(AD)R r 69B.',
      pen: [
        { l: 'First offence', min: 8, max: 40, imp: 'up to 12 months' },
        { l: 'Subsequent offence', min: 20, max: 80, imp: 'up to 18 months', disq: 'mandatory 9 months – 3 years (cumulative, s 49(8))' }
      ],
      mp: null, mpSrc: 'Not infringeable: the RT(A)R r 23 entry for s 49(1) excludes cases where s 49(3) applies',
      arrest: 'Arrest without warrant (s 49(3)).',
      impound: 'Impounding offence (driver’s licence): seize and impound within 28 days unless impracticable; 28-day period (s 79A). Court may impound up to 3 months if convicted of a previous impounding offence (driver’s licence) within 3 years (s 80B).',
      notes: [
        'For (a), (b), (ca) and (c), a subsequent offence needs a prior relevant offence (s 49(6)–(7)).',
        'A pending review of the decision excludes (a), (b), (ca) and (c) (s 49(4)).'
      ]
    },
    rta49_3d: {
      w: [["rta:49", "(3)"], ["rta:49", "(9)"], ["rta:49A", ""]], defs: ["penaltyLaws"],
      ref: 'rta:49', cite: 'RTA s 49(1)(a) + s 49(3)(d)', cat: 'licence',
      title: 'Driving while not authorised because of fines enforcement',
      when: 'Disqualified under FPINEA s 19 or 43, or a prescribed corresponding interstate law (s 49(9)), and no other s 49(3) paragraph applies.',
      pen: [{ l: 'Penalty', min: 4, max: 30, imp: 'up to 12 months', disq: 'court may disqualify up to 3 years' }],
      arrest: 'Arrest without warrant (s 49(3)).',
      notes: [
        'Caution option (s 49A): decline to charge and issue a prescribed caution if you suspect the driver did not know and has not been cautioned before.',
        'Necessity permit to drive by the shortest route to a specified place where stopping immediately is impracticable or unsafe (s 49A(4)–(5)).',
        'Not an impounding offence (s 78A).'
      ]
    },
    rta49_b: {
      w: [["rta:49", "(1)"]], defs: [],
      ref: 'rta:49', cite: 'RTA s 49(1)(b)', cat: 'licence',
      title: 'Employing or permitting an unauthorised person to drive',
      when: 'Employs or permits another person to drive a motor vehicle while that person is not authorised.',
      pen: [{ l: 'First offence', max: 6 }, { l: 'Subsequent offence', max: 12 }]
    },
    rtada38: {
      w: [["rtadA:38", ""]], defs: ["extraordinary", "impLic"],
      ref: 'rtadA:38', cite: 'RT(AD)A s 38(1)', cat: 'licence',
      title: 'Extraordinary licence not complied with',
      when: 'Extraordinary licence holder drives at a time, for a purpose, in a locality, or otherwise than as authorised or conditioned by the licence.',
      pen: [{ l: 'Penalty', max: 24 }],
      impound: 's 38(1)(a) is an impounding offence (driver’s licence): RTA s 79A applies (28 days).',
      notes: [
        'The court must cancel the extraordinary licence unless a fine is adequate in the special circumstances (s 38(2)).',
        'Regulations may require an alcohol offender to be prosecuted under RTA s 49(3)(da) instead (s 38(3)).'
      ]
    },
    adr35: {
      w: [["adr:35", ""]], defs: ["sch7"],
      ref: 'adr:35', cite: 'RT(AD)R r 35(2)', cat: 'licence',
      title: 'Contravening a licence condition (not a Schedule 7 condition)',
      when: 'Holder breaches a condition of the licence other than a Schedule 7 condition (A, B, E, I, N, S, Z).',
      pen: [{ l: 'First offence', max: 6 }, { l: 'Subsequent offence', max: 12 }],
      mp: 1, mpSrc: 'RT(AD)R r 35(2)',
      notes: ['Breach of a Schedule 7 condition means the licence does not authorise the driving: consider RTA s 49 instead (r 35(1)).']
    },
    adr36_1: {
      w: [["adr:36", "(1)"], ["adr:36", "(3)"]], defs: ["provisional", "novice1a"],
      ref: 'adr:36', cite: 'RT(AD)R r 36(1)', cat: 'licence',
      title: 'Provisional licence holder not displaying P plates',
      when: 'P-plate holder drives without 2 conforming plates visible front and rear. Red P for novice type 1A, green P otherwise (r 36(3)).',
      pen: [{ l: 'Penalty', max: 3 }], mp: 2, mpSrc: 'RT(AD)R r 36(1)'
    },
    adr36_6: {
      w: [["adr:36", "(6)"]], defs: [],
      ref: 'adr:36', cite: 'RT(AD)R r 36(6)', cat: 'licence',
      title: 'Non-provisional driver displaying a P plate',
      when: 'Driver who does not hold a provisional licence drives while a P plate is displayed.',
      pen: [{ l: 'Penalty', max: 2 }], mp: 1, mpSrc: 'RT(AD)R r 36(6)'
    },
    adr48: {
      w: [["adr:47", "(3)"], ["adr:48", ""]], defs: [],
      ref: 'adr:48', cite: 'RT(AD)R r 48(2)', cat: 'licence',
      title: 'Learner exceeding 100 km/h or breaching another permit condition',
      when: 'Learner breaches the 100 km/h condition (r 47(3)(b)) or any other permit condition except the accompaniment condition.',
      pen: [{ l: 'Penalty', max: 4 }], mp: 2, mpSrc: 'RT(AD)R r 48(2)',
      notes: ['Unaccompanied learner: the permit does not authorise the driving (r 48(1)); consider RTA s 49.']
    },
    adr49_1: {
      w: [["adr:49", "(1)"], ["adr:49", "(2)"]], defs: ["learnerDriver"],
      ref: 'adr:49', cite: 'RT(AD)R r 49(1)', cat: 'licence',
      title: 'Learner not displaying L plates',
      when: 'Person driving while learning does not display 2 L plates visible front and rear.',
      pen: [{ l: 'Penalty', max: 2 }], mp: 1, mpSrc: 'RT(AD)R r 49(1)'
    },
    adr49_3: {
      w: [["adr:49", "(3)"]], defs: [],
      ref: 'adr:49', cite: 'RT(AD)R r 49(3)', cat: 'licence',
      title: 'Person in charge not ensuring L plates displayed',
      when: 'Person in charge of the vehicle (the instructor) fails to ensure L plates are displayed.',
      pen: [{ l: 'Penalty', max: 2 }], mp: 1, mpSrc: 'RT(AD)R r 49(3)'
    },
    adr63: {
      w: [["adr:63", ""]], defs: ["recog"],
      ref: 'adr:63', cite: 'RT(AD)R r 63', cat: 'licence',
      title: 'Interstate licence not carried or produced',
      when: 'Driver relying on another jurisdiction’s authorisation does not carry it (and any required Defence card), or does not produce it when directed.',
      pen: [{ l: 'First offence', max: 8 }, { l: 'Subsequent offence', max: 16 }],
      mp: 3, mpSrc: 'RT(AD)R r 63'
    },
    rtaa33: {
      w: [["rtaa:33", ""]], defs: [],
      ref: 'rtaa:33', cite: 'RT(A)A s 33(2)', cat: 'licence',
      title: 'Failing to produce driver’s licence or learner’s permit on direction',
      when: 'Driver (or instructor of a learner) fails without reasonable excuse to produce the document then and there when directed under s 33(1).',
      pen: [{ l: 'Penalty', max: 50 }], mp: 1, mpSrc: 'RT(A)R r 21',
      notes: ['Defence: produced to the CEO or the Commissioner of Police within a reasonable time after the direction (s 33(3)).']
    },
    rtaa32: {
      w: [["rtaa:32", "(2)"], ["rtaa:32", "(4)"], ["rtaa:32", "(5)"]], defs: [],
      ref: 'rtaa:32', cite: 'RT(A)A s 32(4)', cat: 'licence',
      title: 'Failing to give personal details, or giving false details',
      when: 'Fails without reasonable excuse to give personal details when directed under s 32(2), or gives false or misleading details or evidence.',
      pen: [{ l: 'Penalty', max: 50 }],
      notes: ['Warn the person that failure to comply is an offence: lack of a warning is a defence to s 32(4)(a) (s 32(5)).']
    },

    /* ───────────── VEHICLE LICENCE & DEFECTS ───────────── */
    rtva4: {
      w: [["rtva:4", "(2)"], ["rtva:4", "(3)"], ["rtva:4", "(4)"], ["rtva:4", "(5)"]], defs: ["responsible", "owner", "light"],
      ref: 'rtva:4', cite: 'RT(V)A s 4(2)', cat: 'vehicle',
      title: 'Using an unlicensed vehicle on a road',
      when: 'Responsible person, and each person who uses the vehicle, where a vehicle licence is required and none has been granted or it is not current.',
      pen: [{ l: 'Penalty', max: 10, note: 'plus a court-ordered further penalty equal to 6 months’ vehicle licence charges' }],
      mp: 5, mpSrc: 'RT(A)R r 22 (light vehicle)',
      notes: [
        'No offence within 15 days after expiry (s 4(3); RT(V)R r 16).',
        'No offence while used under a s 13(1) permit or s 13(2) plates per their requirements (s 4(4)).',
        'Interstate-registered vehicle: no offence while its use is authorised under that jurisdiction’s law, unless a responsible person is ordinarily resident in WA (s 4(5)).',
        'No conviction if already convicted or acquitted under Motor Vehicle (Third Party Insurance) Act 1943 s 4(3A) for the same use (s 4(6)).'
      ]
    },
    rtva10_1: {
      w: [["rtva:10", "(1)"]], defs: ["owner"],
      ref: 'rtva:10', cite: 'RT(V)A s 10(1)', cat: 'vehicle',
      title: 'Former owner not notifying sale within 7 days',
      when: 'Licence holder does not notify the CEO of the new owner’s name and address within 7 days of ceasing to own the vehicle.',
      pen: [{ l: 'Penalty', max: 10 }], mp: 2, mpSrc: 'RT(A)R r 22'
    },
    rtva10_2: {
      w: [["rtva:10", "(2)"]], defs: ["owner"],
      ref: 'rtva:10', cite: 'RT(V)A s 10(2)', cat: 'vehicle',
      title: 'New owner not notifying CEO within 14 days',
      when: 'Person who becomes the owner of a licensed vehicle does not notify the CEO within 14 days.',
      pen: [{ l: 'Penalty', max: 10 }], mp: 2, mpSrc: 'RT(A)R r 22'
    },
    rtva73: {
      w: [["rtva:73", "(2)"], ["rtva:73", "(3)"]], defs: [],
      ref: 'rtva:73', cite: 'RT(V)A s 73(2)', cat: 'vehicle',
      title: 'Damaging a defect notice or removing the sticker or notice',
      when: 'While a defect notice is in force, damages or destroys it, removes the sticker, or removes an affixed copy (repairer exception in s 73(3)).',
      pen: [{ l: 'Penalty', max: 40 }], mp: 8, mpSrc: 'RT(A)R r 22'
    },
    rtva75_1: {
      w: [["rtva:75", "(1)"], ["rtva:75", "(2)"]], defs: ["defect"],
      ref: 'rtva:75', cite: 'RT(V)A s 75(1)', cat: 'vehicle',
      title: 'Driving contrary to a defect notice',
      when: 'Drives, or causes or permits driving, of a vehicle bearing a defect sticker or notice otherwise than in accordance with the notice, without reasonable excuse.',
      pen: [{ l: 'Penalty', max: 50 }], mp: 12, mpSrc: 'RT(A)R r 22',
      dp: { n: 3, src: 'RT(AD)R r 66' },
      notes: ['No offence if driven directly from the repair place to the nearest vehicle examiner or inspection station (s 75(2)).']
    },
    rtva75_3: {
      w: [["rtva:75", "(3)"], ["rtva:71", "(2)"]], defs: [],
      ref: 'rtva:75', cite: 'RT(V)A s 75(3)', cat: 'vehicle',
      title: 'Not complying with a direction to move a defective vehicle',
      when: 'Fails without reasonable excuse to comply with a s 71(2) direction about moving the vehicle to a safer place.',
      pen: [{ l: 'Penalty', max: 50 }], mp: 12, mpSrc: 'RT(A)R r 22'
    },
    rtvr119: {
      w: [["rtvr:119", "(1)"]], defs: [],
      ref: 'rtvr:119', cite: 'RT(V)R r 119(1)', cat: 'vehicle',
      title: 'Number plates not rigidly fixed or displayed as required',
      when: 'Responsible person or person in charge fails to keep issued plates rigidly fixed and displayed per r 119(2)–(4).',
      pen: [{ l: 'First offence', max: 4 }, { l: 'Subsequent offence', max: 8 }], mp: 2, mpSrc: 'RT(V)R r 119(1)'
    },
    rtvr120: {
      w: [["rtvr:120", "(2)–(11)"], ["rtvr:120", "(1)"]], defs: ["responsible"],
      ref: 'rtvr:120', cite: 'RT(V)R r 120(2)–(9)', cat: 'vehicle',
      title: 'Number plate unreadable, in an ID prevention state, or obscuring device',
      when: 'A character cannot be read, the plate is bent, angled, covered or altered (ID prevention state), or an obscuring device is fitted or used.',
      pen: [{ l: 'Penalty', max: 64 }], mp: 24, mpSrc: 'RT(V)R r 120'
    },
    rtvr121: {
      w: [["rtvr:121", ""]], defs: [],
      ref: 'rtvr:121', cite: 'RT(V)R r 121', cat: 'vehicle',
      title: 'Painting or interfering with a number plate',
      when: 'Paints or interferes with an issued plate, or permits it, except reinstating it or labelling as allowed.',
      pen: [{ l: 'First offence', max: 4 }, { l: 'Subsequent offence', max: 8 }], mp: 2, mpSrc: 'RT(V)R r 121'
    },
    rta81G: {
      w: [["rta:81G", "(2)"], ["rta:81G", "(1)"]], defs: ["holiday"],
      ref: 'rta:81G', cite: 'RTA s 81G(2)', cat: 'vehicle',
      title: 'Driving with a radar detector fitted or in the vehicle',
      when: 'Drives a motor vehicle on a road fitted with, or carrying, a device capable of detecting speed or visual detection equipment.',
      pen: [{ l: 'First offence', max: 64 }, { l: 'Subsequent offence', max: 96 }],
      mp: 24, mpSrc: 'RT(A)R r 23 (not a heavy vehicle; heavy vehicle 30 PU)', mpHeavy: 30,
      dp: { n: 7, hol: 14, src: 'RT(AD)R r 65' }
    },

    /* ───────────── DRINK & DRUG DRIVING ───────────── */
    rta63_1: {
      w: [["rta:63", "(1)"], ["rta:63", "(5)"]], defs: ["bac"],
      ref: 'rta:63', cite: 'RTA s 63(1)', cat: 'drink',
      title: 'Driving under the influence of alcohol, or of drugs',
      when: 'Drives or attempts to drive while under the influence of alcohol, or of drugs, to such an extent as to be incapable of having proper control. A BAC of 0.15 or above is deemed under the influence (s 63(5)).',
      pen: [
        { l: 'First offence', min: 34, max: 75, disq: 'not less than 10 months' },
        { l: 'Second offence', min: 63, max: 105, imp: 'or 9 months', disq: 'not less than 30 months' },
        { l: 'Subsequent offence', min: 63, max: 150, imp: 'or 18 months', disq: 'permanent' }
      ],
      arrest: 'Arrest without warrant (s 63(3A)).',
      notes: [
        'First offence under (1)(a) with a prior s 64 conviction: 48–75 PU; prior s 64B(3): 54–75 PU, with disqualification set by reference to s 64 / s 64B(3) above 0.14.',
        'Prior s 63(2), 64AB, 67, 67AA or 67AD(6) count as prior s 63(1) offences (s 63(1A)).',
        'If charged while in custody: tell the person of the right to a medical practitioner and to contact a legal practitioner and another person (s 63(4)–(4b)).',
        'Alternative convictions available under s 63(6).'
      ]
    },
    rta63_2: {
      w: [["rta:63", "(2)"]], defs: [],
      ref: 'rta:63', cite: 'RTA s 63(2)', cat: 'drink',
      title: 'Driving under the influence of alcohol and a drug',
      when: 'Drives or attempts to drive while under the influence of alcohol and a drug to such an extent as to be incapable of having proper control.',
      pen: [
        { l: 'First offence', min: 41, max: 113, disq: 'not less than 15 months' },
        { l: 'Second offence', min: 95, max: 158, imp: 'or 9 months', disq: 'not less than 42 months' },
        { l: 'Subsequent offence', min: 95, max: 225, imp: 'or 18 months', disq: 'permanent' }
      ],
      arrest: 'Arrest without warrant (s 63(3A)).',
      notes: ['First offence with a prior s 64 conviction: 48–113 PU; prior s 64B(3): 72–113 PU (s 63(2) penalty (a)–(b)).']
    },
    rta64: {
      w: [["rta:64", "(1)"]], defs: ["bac"],
      ref: 'rta:64', cite: 'RTA s 64(1)', cat: 'drink',
      title: 'Driving with BAC of or above 0.08',
      when: 'Drives or attempts to drive with a blood alcohol content of or above 0.08 g/100 mL.',
      table: {
        cols: ['First', 'Second', 'Subsequent'],
        rows: [
          { band: '0.08 – <0.09', lo: 0.08, hi: 0.09, c: [[15, 45, M(6)], [32, 45, M(8)], [32, 45, M(10)]] },
          { band: '0.09 – <0.11', lo: 0.09, hi: 0.11, c: [[17, 45, M(7)], [34, 45, M(10)], [34, 45, M(13)]] },
          { band: '0.11 – <0.13', lo: 0.11, hi: 0.13, c: [[20, 45, M(8)], [36, 60, M(14)], [36, 60, M(17)]] },
          { band: '≥ 0.13', lo: 0.13, hi: 99, c: [[23, 45, M(9)], [48, 75, M(18)], [48, 90, M(30)]] }
        ]
      },
      arrest: 'Arrest without warrant (s 64(1)).',
      notes: [
        'Each cell: minimum fine – maximum fine (PU), minimum disqualification.',
        'Prior s 63, 64B(3), 67 or 67AD(4)/(6) offences count as prior s 64 offences (s 64(3)).',
        'Alternative convictions: s 64AA, 64A, 64AAA (s 64(4)).'
      ]
    },
    rta64AA: {
      w: [["rta:64AA", "(1)"], ["rta:64AA", "(2)"]], defs: ["bac", "holiday"],
      ref: 'rta:64AA', cite: 'RTA s 64AA(1)', cat: 'drink',
      title: 'Driving with BAC of or above 0.05',
      when: 'Drives or attempts to drive with a blood alcohol content of or above 0.05 g/100 mL.',
      pen: [{ l: 'First offence', max: 25 }],
      table: {
        cols: ['Second', 'Subsequent'],
        rows: [
          { band: '0.05 – <0.07', lo: 0.05, hi: 0.07, c: [[25, 40, M(6)], [25, 40, M(8)]] },
          { band: '≥ 0.07', lo: 0.07, hi: 99, c: [[30, 40, M(8)], [30, 40, M(10)]] }
        ]
      },
      mp: 20, mpSrc: 'RT(A)R r 23 (first offence)',
      dp: { bands: [{ band: '0.05 – <0.06', n: 3, hol: 6 }, { band: '0.06 – <0.07', n: 4, hol: 8 }, { band: '≥ 0.07', n: 5, hol: 10 }], src: 'RT(AD)R r 65 (first offence)' },
      notes: ['Prior s 63, 64, 64B, 67 or 67AD offences count (s 64AA(2c)).']
    },
    rta64A_1: {
      w: [["rta:64A", "(1)"], ["rta:64A", "(2)"], ["rta:64A", "(3)"]], defs: ["novice", "extraordinary", "recentDisq", "alcoholOffender"],
      ref: 'rta:64A', cite: 'RTA s 64A(1)', cat: 'drink',
      title: 'Specified driver with BAC of or above 0.02',
      when: 'Novice driver (licence < 2 years), person disqualified or cancelled for specified alcohol offences, extraordinary licence holder, recently disqualified driver, or alcohol offender (s 64A(2)).',
      pen: [{ l: 'Penalty', min: 8, max: 15, disq: 'not less than 3 months' }]
    },
    rta64A_4: {
      w: [["rta:64A", "(4)"], ["rta:64A", "(5)"]], defs: [],
      ref: 'rta:64A', cite: 'RTA s 64A(4)', cat: 'drink',
      title: 'Specified vehicle driven with BAC of or above 0.02',
      when: 'Vehicle seating more than 12 adults carrying passengers, carrying passengers for hire or reward, GCM 22.5 t or more, or a prescribed dangerous goods vehicle (s 64A(5)).',
      pen: [{ l: 'Penalty', min: 8, max: 15, disq: 'not less than 3 months' }],
      notes: ['Prescribed persons responding to a FES Act incident are excepted for s 64A(5)(a) and (d) vehicles (s 64A(4A)).']
    },
    rta64AAA_1: {
      w: [["rta:64AAA", "(1)"], ["rta:64AAA", "(3)"]], defs: ["s64Aperson"],
      ref: 'rta:64AAA', cite: 'RTA s 64AAA(1)', cat: 'drink',
      title: 'Specified driver with any BAC',
      when: 'Person to whom s 64A(1) applies drives or attempts to drive with any blood alcohol content.',
      pen: [{ l: 'Penalty', min: 8, max: 15 }],
      mp: 8, mpSrc: 'RT(A)R r 23', dp: { n: 3, src: 'RT(AD)R r 65' },
      notes: ['Defence: BAC not caused by an alcoholic beverage (other than for religious observance) or a substance used to consume alcohol (s 64AAA(3)).']
    },
    rta64AAA_2: {
      w: [["rta:64AAA", "(2)"]], defs: ["s64Aveh"],
      ref: 'rta:64AAA', cite: 'RTA s 64AAA(2)', cat: 'drink',
      title: 'Specified vehicle driven with any BAC',
      when: 'Drives or attempts to drive a s 64A(4) vehicle with any blood alcohol content.',
      pen: [{ l: 'Penalty', min: 8, max: 15 }],
      mp: 8, mpSrc: 'RT(A)R r 23', dp: { n: 3, src: 'RT(AD)R r 65' }
    },
    rta64AB: {
      w: [["rta:64AB", "(1)"], ["rta:64AB", "(5)"]], defs: ["assessment"],
      ref: 'rta:64AB', cite: 'RTA s 64AB(1)', cat: 'drink',
      title: 'Driving while impaired by drugs',
      when: 'Drives or attempts to drive while impaired by drugs. Proved via presence of drug plus conduct or appearance consistent with use and inconsistent with proper control (s 64AB(5)).',
      pen: [
        { l: 'First offence', min: 34, max: 75, disq: 'not less than 10 months' },
        { l: 'Second offence', min: 63, max: 105, imp: 'or 9 months', disq: 'not less than 30 months' },
        { l: 'Third or subsequent', min: 63, max: 150, imp: 'or 18 months', disq: 'permanent' }
      ],
      arrest: 'Arrest without warrant (s 64AB(1)).',
      notes: ['Drug presence within 4 hours (12 hours if sample under s 66(8B)) is presumed present at the time of driving (s 64AB(7)).']
    },
    rta64AC: {
      w: [["rta:64AC", "(1)"]], defs: ["pid", "holiday"],
      ref: 'rta:64AC', cite: 'RTA s 64AC(1)', cat: 'drink',
      title: 'Driving with a prescribed illicit drug in oral fluid or blood',
      when: 'Drives or attempts to drive while a prescribed illicit drug is present in oral fluid or blood.',
      pen: [
        { l: 'First offence', max: 25 },
        { l: 'Second or subsequent', min: 25, max: 40, disq: 'not less than 6 months' }
      ],
      dp: { n: 3, hol: 6, src: 'RT(AD)R r 65 (first offence)' }
    },
    rta64B_1: {
      w: [["rta:64B", "(1)"]], defs: ["pid", "bac"],
      ref: 'rta:64B', cite: 'RTA s 64B(1)', cat: 'drink',
      title: 'Illicit drug present and BAC of or above 0.05',
      when: 'Drives or attempts to drive with a prescribed illicit drug in oral fluid or blood and BAC of or above 0.05.',
      table: {
        cols: ['First', 'Second', 'Subsequent'],
        rows: [
          { band: '0.05 – <0.07', lo: 0.05, hi: 0.07, c: [[null, 38, M(3)], [38, 60, M(9)], [38, 60, M(12)]] },
          { band: '≥ 0.07', lo: 0.07, hi: 99, c: [[null, 38, M(3)], [45, 60, M(12)], [45, 60, M(15)]] }
        ]
      },
      arrest: 'Arrest without warrant (s 64B(6)).'
    },
    rta64B_3: {
      w: [["rta:64B", "(3)"]], defs: ["pid", "bac"],
      ref: 'rta:64B', cite: 'RTA s 64B(3)', cat: 'drink',
      title: 'Illicit drug present and BAC of or above 0.08',
      when: 'Drives or attempts to drive with a prescribed illicit drug in oral fluid or blood and BAC of or above 0.08.',
      table: {
        cols: ['First', 'Second', 'Subsequent'],
        rows: [
          { band: '0.08 – <0.09', lo: 0.08, hi: 0.09, c: [[23, 68, M(9)], [48, 68, M(12)], [48, 68, M(15)]] },
          { band: '0.09 – <0.11', lo: 0.09, hi: 0.11, c: [[26, 68, M(11)], [51, 68, M(15)], [51, 68, M(20)]] },
          { band: '0.11 – <0.13', lo: 0.11, hi: 0.13, c: [[30, 68, M(12)], [54, 90, M(21)], [54, 90, M(26)]] },
          { band: '≥ 0.13', lo: 0.13, hi: 99, c: [[35, 68, M(14)], [72, 113, M(27)], [72, 135, M(42)]] }
        ]
      },
      arrest: 'Arrest without warrant (s 64B(6)).'
    },
    rta64C_1: {
      w: [["rta:64C", "(1)"]], defs: ["pid", "s64Aperson", "s64Aveh"],
      ref: 'rta:64C', cite: 'RTA s 64C(1)', cat: 'drink',
      title: 'Specified driver or vehicle: illicit drug and any BAC',
      when: 'Illicit drug present and any BAC, where s 64A(1) applies to the person or s 64A(4) to the vehicle.',
      pen: [
        { l: 'First offence', min: 12, max: 38, disq: 'not less than 3 months' },
        { l: 'Second or subsequent', min: 38, max: 60, disq: 'not less than 9 months' }
      ]
    },
    rta64C_4: {
      w: [["rta:64C", "(4)"]], defs: ["pid", "s64Aperson", "s64Aveh"],
      ref: 'rta:64C', cite: 'RTA s 64C(4)', cat: 'drink',
      title: 'Specified driver or vehicle: illicit drug and BAC of or above 0.02',
      when: 'Illicit drug present and BAC of or above 0.02, where s 64A(1) applies to the person or s 64A(4) to the vehicle.',
      pen: [
        { l: 'First offence', min: 12, max: 38, disq: 'not less than 6 months' },
        { l: 'Second or subsequent', min: 38, max: 60, disq: 'not less than 10 months' }
      ]
    },
    rta67_2: {
      w: [["rta:67", "(1)"], ["rta:67", "(2)"], ["rta:67", "(5)"]], defs: ["sampleTaker"],
      ref: 'rta:67', cite: 'RTA s 67(2)', cat: 'drink',
      title: 'Failing to comply with a s 66 requirement (evidential breath, blood, accompany)',
      when: 'Fails to provide breath for analysis, allow a blood sample, or accompany and wait, as required under s 66.',
      pen: [
        { l: 'First offence', min: 41, max: 113, disq: 'not less than 15 months' },
        { l: 'Second offence', min: 95, max: 158, imp: 'or 9 months', disq: 'not less than 42 months' },
        { l: 'Subsequent offence', min: 95, max: 225, imp: 'or 18 months', disq: 'permanent' }
      ],
      arrest: 'Arrest without warrant (s 67(3A)).',
      notes: [
        'First offence with a prior s 64 conviction: 48–113 PU; prior s 64B(3): 72–113 PU.',
        'Defence: substantial reason for failing other than a desire to avoid providing evidence (s 67(5)).'
      ]
    },
    rta67_3: {
      w: [["rta:67", "(3)"]], defs: ["bh", "gbh"],
      ref: 'rta:67', cite: 'RTA s 67(3)', cat: 'drink',
      title: 'Failing to comply after an injury crash (crime)',
      when: 'Fails to comply with a s 66 requirement after the officer advised the vehicle was involved in an incident causing death, GBH or bodily harm, and explained the consequences.',
      pen: [
        { l: 'Indictment', imp: '14 years', disq: 'not less than 2 years' },
        { l: 'Summary (no death)', max: 160, imp: 'or 18 months', disq: 'not less than 18 months' }
      ],
      arrest: 'Arrest without warrant (s 67(3A)).',
      notes: ['You must advise of the belief and explain the consequences when making the requirement (s 67(3)(b)).']
    },
    rta67A: {
      w: [["rta:67A", "(1)"], ["rta:67A", "(6)"]], defs: [],
      ref: 'rta:67A', cite: 'RTA s 67A', cat: 'drink',
      title: 'Failing to comply with another s 66–66E requirement (e.g. preliminary breath test)',
      when: 'Fails to comply with a requirement under ss 66–66E not covered by ss 66(1aa), 66C(2), 67, 67AA, 67AB, 67AC or 67AD.',
      pen: [
        { l: 'First offence', min: 9, max: 24, disq: 'not less than 3 months' },
        { l: 'Subsequent offence', min: 18, max: 42, disq: 'not less than 6 months' }
      ],
      notes: ['Defence for a refused preliminary breath test: the person then complied with the evidential breath or blood requirement arising from it (s 67A(6)).']
    },
    rta67AA: {
      w: [["rta:67AA", "(1)"]], defs: ["assessment", "sampleTaker"],
      ref: 'rta:67AA', cite: 'RTA s 67AA(1)', cat: 'drink',
      title: 'Failing to undergo drug assessment, allow blood sample, or accompany (s 66A/66B)',
      when: 'Fails to undergo a driver assessment, or to allow a blood sample or accompany and wait under s 66B(1).',
      pen: [
        { l: 'First offence', min: 34, max: 75, disq: 'not less than 10 months' },
        { l: 'Second offence', min: 63, max: 105, imp: 'or 9 months', disq: 'not less than 30 months' },
        { l: 'Subsequent offence', min: 63, max: 150, imp: 'or 18 months', disq: 'permanent' }
      ],
      arrest: 'Arrest without warrant (s 67AA(2)).'
    },
    rta67AB: {
      w: [["rta:67AB", "(1)"]], defs: ["holiday"],
      ref: 'rta:67AB', cite: 'RTA s 67AB(1)', cat: 'drink',
      title: 'Failing to provide oral fluid or allow blood sample (s 66D/66E)',
      when: 'Fails to provide an oral fluid sample, allow a blood sample, or accompany and wait under s 66D or 66E.',
      pen: [
        { l: 'First offence', max: 25 },
        { l: 'Second or subsequent', min: 25, max: 40, disq: 'not less than 6 months' }
      ],
      arrest: 'Arrest without warrant (s 67AB(2)).',
      dp: { n: 3, hol: 6, src: 'RT(AD)R r 65 (first offence)' }
    },
    rta67AC: {
      w: [["rta:67AC", "(1)"], ["rta:67AC", "(2)"], ["rta:67AC", "(4)"]], defs: ["s64Aperson", "s64Aveh"],
      ref: 'rta:67AC', cite: 'RTA s 67AC(2) / (4)', cat: 'drink',
      title: 'Specified driver or vehicle with alcohol, refusing a drug test',
      when: 'After a breath analysis shows any BAC (subs (2)) or 0.02 or above (subs (4)), where s 64A(1) or 64A(4) applies, fails to comply with a blood, oral fluid or accompany requirement.',
      pen: [
        { l: 'Subs (2) first', min: 12, max: 38, disq: 'not less than 3 months' },
        { l: 'Subs (2) second+', min: 38, max: 60, disq: 'not less than 9 months' },
        { l: 'Subs (4) first', min: 12, max: 38, disq: 'not less than 6 months' },
        { l: 'Subs (4) second+', min: 38, max: 60, disq: 'not less than 10 months' }
      ]
    },
    rta67AD_2: {
      w: [["rta:67AD", "(1)"], ["rta:67AD", "(2)"]], defs: [],
      ref: 'rta:67AD', cite: 'RTA s 67AD(2)', cat: 'drink',
      title: 'BAC of or above 0.05 and refusing a drug test',
      when: 'Breath analysis shows 0.05 or above and the person fails to comply with a blood, oral fluid or accompany requirement.',
      table: {
        cols: ['First', 'Second', 'Subsequent'],
        rows: [
          { band: '0.05 – <0.07', lo: 0.05, hi: 0.07, c: [[null, 38, M(3)], [38, 60, M(9)], [38, 60, M(12)]] },
          { band: '≥ 0.07', lo: 0.07, hi: 99, c: [[null, 38, M(3)], [38, 60, M(12)], [38, 60, M(15)]] }
        ]
      }
    },
    rta67AD_4: {
      w: [["rta:67AD", "(1)"], ["rta:67AD", "(4)"]], defs: [],
      ref: 'rta:67AD', cite: 'RTA s 67AD(4)', cat: 'drink',
      title: 'BAC of or above 0.08 and refusing a drug test',
      when: 'Breath analysis shows 0.08 or above and the person fails to comply with a blood, oral fluid or accompany requirement.',
      table: {
        cols: ['First', 'Second', 'Subsequent'],
        rows: [
          { band: '0.08 – <0.09', lo: 0.08, hi: 0.09, c: [[23, 68, M(9)], [48, 68, M(12)], [48, 68, M(15)]] },
          { band: '0.09 – <0.11', lo: 0.09, hi: 0.11, c: [[26, 68, M(11)], [51, 68, M(15)], [51, 68, M(20)]] },
          { band: '0.11 – <0.13', lo: 0.11, hi: 0.13, c: [[30, 68, M(12)], [54, 90, M(21)], [54, 90, M(26)]] },
          { band: '≥ 0.13', lo: 0.13, hi: 99, c: [[35, 68, M(14)], [72, 113, M(27)], [72, 135, M(42)]] }
        ]
      }
    },
    rta67AD_6: {
      w: [["rta:67AD", "(1)"], ["rta:67AD", "(6)"]], defs: [],
      ref: 'rta:67AD', cite: 'RTA s 67AD(6)', cat: 'drink',
      title: 'BAC of or above 0.15 and refusing a drug test',
      when: 'Breath analysis shows 0.15 or above and the person fails to comply with a blood, oral fluid or accompany requirement.',
      pen: [
        { l: 'First offence', min: 41, max: 113, disq: 'not less than 15 months' },
        { l: 'Second offence', min: 95, max: 158, imp: 'or 9 months', disq: 'not less than 42 months' },
        { l: 'Subsequent offence', min: 95, max: 225, imp: 'or 18 months', disq: 'permanent' }
      ],
      notes: ['First offence with a prior s 64 conviction: 48–113 PU; prior s 64B(3): 72–113 PU.']
    },
    rta71BA: {
      w: [["rta:71BA", "(3)"]], defs: [],
      ref: 'rta:71BA', cite: 'RTA s 71BA(3)', cat: 'drink',
      title: 'Contravening a 24-hour driving prohibition notice',
      when: 'Drives within 24 hours of receiving a prohibition notice.',
      pen: [{ l: 'First offence', max: 25 }, { l: 'Second or subsequent', max: 40 }],
      mp: 12, mpSrc: 'RT(A)R r 23'
    },
    rta71B: {
      w: [["rta:71B", "(1)"], ["rta:71B", "(8)"]], defs: [],
      ref: 'rta:71B', cite: 'RTA s 71B(8)', cat: 'drink',
      title: 'Not handing over vehicle keys, or obstructing',
      when: 'Contravenes a s 71B(1) requirement to hand over keys, or obstructs the officer’s s 71B powers.',
      pen: [{ l: 'Penalty', max: 12 }]
    },

    /* ───────────── DANGEROUS DRIVING & CRASHES ───────────── */
    rta59: {
      w: [["rta:59", "(1)"], ["rta:59", "(3)"]], defs: ["gbh", "aggravation", "mandDisq"],
      ref: 'rta:59', cite: 'RTA s 59(1)', cat: 'crash',
      title: 'Dangerous driving causing death or grievous bodily harm (crime)',
      when: 'Vehicle involved in an incident causing death or GBH while driving under the influence of alcohol and/or drugs (incapable of proper control), or in a manner (including speed) dangerous to the public or any person.',
      pen: [
        { l: 'Under influence or aggravated: death', imp: '20 years', note: 'and a fine of any amount' },
        { l: 'Under influence or aggravated: GBH', imp: '14 years', note: 'and a fine of any amount' },
        { l: 'Other: death', imp: '10 years', note: 'and a fine of any amount' },
        { l: 'Other: GBH', imp: '7 years', note: 'and a fine of any amount' },
        { l: 'Summary (no death)', max: 720, imp: 'or 3 years', disq: 'not less than 2 years' }
      ],
      disqAll: 'Mandatory disqualification of not less than 2 years.',
      notes: [
        'Escaping police pursuit (s 49AB(1)(c)): minimum 12 months imprisonment, not suspended (s 59(4A)).',
        'Alternative summary convictions: s 59A, 59BA(1), 61 or 62 (s 59(4)).'
      ]
    },
    rta59A: {
      w: [["rta:59A", "(1)"], ["rta:59A", "(3)"], ["rta:59A", "(3a)"]], defs: ["bh", "aggravation"],
      ref: 'rta:59A', cite: 'RTA s 59A(1)', cat: 'crash',
      title: 'Dangerous driving causing bodily harm',
      when: 'Vehicle involved in an incident causing bodily harm while under the influence (incapable) or driving dangerously.',
      pen: [
        { l: 'First offence', max: 180, imp: 'or 9 months', disq: 'not less than 12 months' },
        { l: 'Second or subsequent', max: 360, imp: 'or 18 months', disq: 'not less than 18 months' },
        { l: 'Under influence or aggravated (crime)', imp: '10 years', note: 'and a fine of any amount', disq: 'not less than 2 years' },
        { l: 'Crime: summary', max: 720, imp: 'or 3 years', disq: 'not less than 18 months' }
      ],
      notes: [
        'Escaping police pursuit: minimum 6 months imprisonment, not suspended (s 59A(4A)).',
        'Alternative convictions: s 59BA(1), 61 or 62 (s 59A(4)).'
      ]
    },
    rta59BA: {
      w: [["rta:59BA", "(1)"]], defs: ["bh", "gbh"],
      ref: 'rta:59BA', cite: 'RTA s 59BA(1)', cat: 'crash',
      title: 'Careless driving causing death, GBH or bodily harm',
      when: 'Vehicle involved in an incident causing death, GBH or bodily harm while driving without due care and attention.',
      pen: [{ l: 'Penalty', max: 720, imp: 'or 3 years', disq: 'not less than 3 months' }],
      notes: ['Alternative conviction: s 62 (s 59BA(3)).']
    },
    rta60: {
      w: [["rta:60", "(1)"], ["rta:60", "(1A)"], ["rta:60B", ""]], defs: ["recklessManner", "confZone", "impDrv"],
      ref: 'rta:60', cite: 'RTA s 60(1A)', cat: 'crash',
      title: 'Driving in a reckless manner',
      when: 'Wilfully drives in a manner (including speed) that is inherently dangerous, or dangerous in all the circumstances.',
      pen: [
        { l: 'First offence', max: 120, imp: 'or 9 months', disq: 'not less than 6 months' },
        { l: 'Second offence', max: 180, imp: 'or 9 months', disq: 'not less than 12 months' },
        { l: 'Third or subsequent', max: 240, imp: 'or 12 months', disq: 'permanent' },
        { l: 'Escaping pursuit (crime)', imp: '5 years (summary 2 years)', disq: 'min 6 months jail not suspended; disq ≥ 2 years (1st/2nd) or permanent (3rd+)' }
      ],
      penSrc: 's 60B',
      arrest: 'Arrest without warrant on reasonable suspicion (s 60C).',
      impound: 'Impounding offence (driving): must seize and impound within 28 days unless impracticable; 28 days, or 3 months for a previous offender (s 79). Court may confiscate (s 80A).'
    },
    rta60A: {
      w: [["rta:60A", ""], ["rta:60B", ""]], defs: ["aboveLimit", "confZone", "impDrv"],
      ref: 'rta:60A', cite: 'RTA s 60A', cat: 'crash',
      title: 'Driving at reckless speed',
      when: 'Drives at 155 km/h or more (s 60A(1)), or at 45 km/h or more above the speed limit (s 60A(2)).',
      pen: [
        { l: 'First offence', max: 120, imp: 'or 9 months', disq: 'not less than 6 months' },
        { l: 'Second offence', max: 180, imp: 'or 9 months', disq: 'not less than 12 months' },
        { l: 'Third or subsequent', max: 240, imp: 'or 12 months', disq: 'permanent' },
        { l: 'Escaping pursuit (crime)', imp: '5 years (summary 2 years)', disq: 'min 6 months jail not suspended; disq ≥ 2 years (1st/2nd) or permanent (3rd+)' }
      ],
      penSrc: 's 60B',
      arrest: 'Arrest without warrant on reasonable suspicion (s 60C).',
      impound: 'Impounding offence (driving): s 79 (28 days; 3 months for a previous offender). Court may confiscate where 90 km/h or more over the limit, school zone, or repeat offences (s 80A).',
      notes: ['Alternative convictions: s 60(1A), 61 or 62 (s 60A(3)).']
    },
    rta61: {
      w: [["rta:61", "(1)"], ["rta:61", "(3)"]], defs: ["aggravation"],
      ref: 'rta:61', cite: 'RTA s 61(1)', cat: 'crash',
      title: 'Dangerous driving',
      when: 'Drives in a manner (including speed) dangerous to the public or any person, in all the circumstances.',
      pen: [
        { l: 'First offence', max: 60 },
        { l: 'Subsequent offence', max: 120, imp: 'or 9 months', disq: 'not less than 12 months' },
        { l: 'Escaping pursuit (s 49AB(1)(c))', max: 720, imp: 'or 3 years', disq: 'not less than 2 years' }
      ],
      dp: { n: 6, src: 'RT(AD)R r 65 (first offence)' },
      notes: ['Prior s 59, 59A, 60 or 60A offences count as prior s 61 offences (s 61(4)).']
    },
    rta62: {
      w: [["rta:62", ""]], defs: [],
      ref: 'rta:62', cite: 'RTA s 62', cat: 'crash',
      title: 'Careless driving',
      when: 'Drives without due care and attention.',
      pen: [{ l: 'Penalty', max: 30 }], mp: 6, mpSrc: 'RT(A)R r 23',
      dp: { n: 3, src: 'RT(AD)R r 65' }
    },
    rta62A: {
      w: [["rta:62A", ""]], defs: ["impDrv", "confZone"],
      ref: 'rta:62A', cite: 'RTA s 62A', cat: 'crash',
      title: 'Causing excessive noise or smoke from tyres',
      when: 'Wilfully drives so tyres create smoke or excessive noise, or leave a substance on the surface, of a road, confiscation zone or carpark.',
      pen: [{ l: 'Penalty', max: 30 }], dp: { n: 3, src: 'RT(AD)R r 65' },
      impound: 'Impounding offence (driving): s 79 (28 days; 3 months for a previous offender).'
    },
    rta54_3: {
      w: [["rta:54", "(1)"], ["rta:54", "(2)"], ["rta:54", "(3)"]], defs: ["bh", "gbh"],
      ref: 'rta:54', cite: 'RTA s 54(1)–(3)', cat: 'crash',
      title: 'Failing to stop or ensure assistance after an injury crash (crime)',
      when: 'Driver of a vehicle in an incident causing bodily harm fails to stop immediately, or to ensure each victim receives necessary and practicable assistance including medical aid.',
      pen: [
        { l: 'Death', imp: '20 years', disq: 'not less than 2 years' },
        { l: 'GBH', imp: '14 years', disq: 'not less than 2 years' },
        { l: 'Other bodily harm', imp: '10 years', disq: 'not less than 12 months' },
        { l: 'Summary (other bodily harm)', imp: '3 years', disq: 'not less than 12 months' }
      ],
      notes: ['Defences: not aware of the incident (s 54(5)); injury prevented compliance (s 54(7)).']
    },
    rta54_6: {
      w: [["rta:54", "(6)"]], defs: [],
      ref: 'rta:54', cite: 'RTA s 54(6)', cat: 'crash',
      title: 'Failing to give name and address after an injury crash',
      when: 'Driver fails to give name and address (and the responsible person’s, if known) when required by a victim, representative or police officer.',
      pen: [{ l: 'Penalty', max: 30 }], mp: 10, mpSrc: 'RT(A)R r 23'
    },
    rta55_1: {
      w: [["rta:55", "(1)"], ["rta:55", "(3)"]], defs: [],
      ref: 'rta:55', cite: 'RTA s 55(1)', cat: 'crash',
      title: 'Failing to stop after a property damage crash',
      when: 'Driver of a vehicle in an incident damaging property fails to stop immediately and remain to comply with s 55(4).',
      pen: [{ l: 'Penalty', max: 30, disq: 'court may disqualify if sufficiently serious' }], mp: 10, mpSrc: 'RT(A)R r 23',
      notes: ['Defences: not aware (s 55(3)); injury prevented compliance (s 55(5)).']
    },
    rta55_4: {
      w: [["rta:55", "(4)"]], defs: [],
      ref: 'rta:55', cite: 'RTA s 55(4)', cat: 'crash',
      title: 'Failing to give name and address after a property damage crash',
      when: 'Driver fails to give details when required by the owner, representative or police officer.',
      pen: [{ l: 'Penalty', max: 30 }], mp: 10, mpSrc: 'RT(A)R r 23'
    },
    rta56_2: {
      w: [["rta:56", "(1)"], ["rta:56", "(2)"]], defs: ["gbh"],
      ref: 'rta:56', cite: 'RTA s 56(1)–(2)', cat: 'crash',
      title: 'Failing to report a death or GBH crash (crime)',
      when: 'Driver does not report forthwith to the officer in charge of a police station or as the Commissioner approves, where the incident caused death or GBH.',
      pen: [
        { l: 'Indictment', imp: '10 years', disq: 'not less than 12 months' },
        { l: 'Summary', imp: '12 months', disq: 'not less than 12 months' }
      ],
      notes: ['Defences: injury prevented compliance, or police attended and took the particulars (s 56(5)).']
    },
    rta56_3: {
      w: [["rta:56", "(1)"], ["rta:56", "(3)"]], defs: ["bh"],
      ref: 'rta:56', cite: 'RTA s 56(1), (3)', cat: 'crash',
      title: 'Failing to report a bodily harm crash',
      when: 'Driver does not report forthwith an incident causing bodily harm (not death or GBH).',
      pen: [{ l: 'Penalty', imp: '12 months', disq: 'not less than 12 months' }],
      notes: ['Defences: injury prevented compliance, or police attended and took the particulars (s 56(5)).']
    },
    rta56_4: {
      w: [["rta:56", "(4)"], ["rta:56", "(5)"], ["rta:56", "(6)"]], defs: [],
      ref: 'rta:56', cite: 'RTA s 56(4)', cat: 'crash',
      title: 'Failing to report a property damage crash',
      when: 'Driver does not report forthwith an incident in which property was damaged.',
      pen: [{ l: 'First offence', max: 8 }, { l: 'Subsequent offence', max: 16 }],
      notes: [
        'Defences: police attended and took the particulars (s 56(5)(b)); reasonable belief the damage did not exceed the prescribed amount and each owner was present or represented (s 56(6)).'
      ]
    },
    rta57: {
      w: [["rta:57", ""]], defs: [],
      ref: 'rta:57', cite: 'RTA s 57', cat: 'crash',
      title: 'Owner failing to help identify the driver, or giving false information',
      when: 'Where use of the vehicle caused death or bodily harm, the responsible person or person entrusted with the vehicle fails to give information that may identify the driver when required by police, or gives false information.',
      pen: [{ l: 'Penalty', max: 60, imp: 'or 12 months' }]
    },
    rtaa44: {
      w: [["rtaa:44", ""], ["rtaa:39", "(2)"]], defs: [],
      ref: 'rtaa:44', cite: 'RT(A)A s 44', cat: 'crash',
      title: 'Failing to comply with a police direction to stop, move or leave a vehicle',
      when: 'Fails without reasonable excuse to comply with a direction under RT(A)A s 39, 40, 41 or 42.',
      pen: [
        { l: 'Penalty', max: 100 },
        { l: 'Failing to stop while escaping pursuit', min: 100, imp: 'up to 2 years', disq: 'not less than 2 years' }
      ],
      mp: 12, mpSrc: 'RT(A)R r 21'
    }
  };

  const POW = {
    rtaa39: { w: [["rtaa:39", "(2)"], ["rtaa:39", "(3)"]], defs: [], ref: 'rtaa:39', cite: 'RT(A)A s 39', title: 'Direct the driver to stop', txt: 'Direct a driver to stop (without delay or at the nearest safe place), and direct any person not to move or interfere with the vehicle, its equipment or load, for exercising other road law powers. Non-compliance: s 44.' },
    rtaa42: { w: [["rtaa:42", ""]], defs: [], ref: 'rtaa:42', cite: 'RT(A)A s 42', title: 'Direct a driver out of the driver’s seat', txt: 'Where you reasonably believe the driver is not qualified, fit or authorised to drive, direct them to vacate the driver’s seat, leave the vehicle, and not re-occupy the seat or re-enter until permitted.' },
    rtaa32: { w: [["rtaa:32", "(2)"], ["rtaa:32", "(3)"]], defs: [], ref: 'rtaa:32', cite: 'RT(A)A s 32', title: 'Require personal details', txt: 'Direct a person to give full name, date of birth, current and usual addresses and business address where you reasonably suspect a road law offence, crash involvement, or that they can assist. May require evidence of a detail you suspect is false. Warn that failure is an offence.' },
    rtaa33: { w: [["rtaa:33", "(1)"]], defs: [], ref: 'rtaa:33', cite: 'RT(A)A s 33', title: 'Require production of licence', txt: 'Direct the driver of any vehicle, or an instructor supervising a learner, to produce the driver’s licence document or learner’s permit then and there.' },
    rtaa52: { w: [["rtaa:52", "(2)"], ["rtaa:52", "(4)"]], defs: ["defect"], ref: 'rtaa:52', cite: 'RT(A)A s 52', title: 'Inspect the vehicle', txt: 'Inspect and enter a vehicle on a road or public place for any defect (RT(V)A s 70) or MDLR compliance, at any time and without consent. Includes examining, testing (including a test drive), measuring and photographing.' },
    cia19: { w: [["cia:19", ""]], defs: [], ref: 'cia:19', cite: 'CIA s 19', title: 'Stopping a vehicle under the CIA', txt: 'Use reasonably necessary means to stop a vehicle (not means intended or likely to cause death or GBH), detain it for a reasonable period and move it to a suitable place to exercise the power.' },
    cia39: { w: [["cia:39", "(1)"]], defs: ["suspects"], ref: 'cia:39', cite: 'CIA s 39', title: 'Search a vehicle for things relevant to an offence', txt: 'On reasonable suspicion that a vehicle carries, or is, a thing relevant to an offence, or an offence is occurring in it: stop, enter and search, establish a protected forensic area, and seize things relevant (subject to s 146).' },
    cia128: { w: [["cia:128", "(2)"], ["cia:128", "(3)"]], defs: ["serious", "suspects"], ref: 'cia:128', cite: 'CIA s 128', title: 'Arrest without warrant', txt: 'Serious offence (statutory penalty of 5 years or more): arrest on reasonable suspicion. Other offences: also need a s 128(3)(b) ground, such as identity cannot be verified, the offence will continue or be repeated, or safety or evidence is at risk.' },
    rta49A: { w: [["rta:49A", ""]], defs: [], ref: 'rta:49A', cite: 'RTA s 49A', title: 'Caution and necessity permit (fines enforcement)', txt: 'For a s 49(3)(d) driver: decline to charge and issue a prescribed caution where the driver did not know and has not been cautioned before. Grant a necessity permit to drive by the shortest route to a specified place where stopping immediately is impracticable or unsafe.' },
    rta79A: { w: [["rta:79A", ""]], defs: ["impLic"], ref: 'rta:79A', cite: 'RTA s 79A', title: 'Impound: driver’s licence offence', txt: 'On reasonable suspicion of an impounding offence (driver’s licence), you must seize and impound the vehicle within 28 days after the offence unless impracticable. Impounding period: 28 days. Notice of impounding: s 79B.' },
    rta79: { w: [["rta:79", "(1)"], ["rta:79", "(3A)"]], defs: ["impDrv", "prevOff"], ref: 'rta:79', cite: 'RTA s 79', title: 'Impound: reckless driving, reckless speed, tyre smoke', txt: 'On reasonable suspicion of an impounding offence (driving) (s 60, 60A or 62A), you must seize and impound within 28 days unless impracticable. 28 days; specify 3 months where you reasonably believe the driver is a previous offender (s 79(3A)).' },
    rta80O: { w: [["rta:80O", "(1)"], ["rta:80O", "(2)"]], defs: [], ref: 'rta:80O', cite: 'RTA s 80O', title: 'Impound an unlicensed motorcycle', txt: 'Where a motorcycle used on a road commits RT(V)A s 4(2) and was not licensed, permitted or plated under RT(V)A s 13 at any time in the past 2 years: may seize and impound within 28 days of the use.' },
    rta60C: { w: [["rta:60C", ""]], defs: [], ref: 'rta:60C', cite: 'RTA s 60C', title: 'Arrest: reckless driving or speed', txt: 'Arrest without warrant on reasonable suspicion of an offence against s 60 or 60A.' },
    rtva71: { w: [["rtva:71", ""]], defs: ["defect"], ref: 'rtva:71', cite: 'RT(V)A s 71', title: 'Issue a defect notice', txt: 'Where you reasonably believe a vehicle has a defect: issue a defect notice directing that it not be driven at all, or only at a specified time, by a specified route to a station, repairer or other place, or on reasonable conditions. Give directions to move it to a safer place (s 71(2)). Serve under s 73.' },
    rtvr122: { w: [["rtvr:122", ""]], defs: [], ref: 'rtvr:122', cite: 'RT(V)R r 122', title: 'Seize number plates', txt: 'Seize a number plate you reasonably believe is not issued for a current vehicle licence, is fixed to a vehicle other than the one it was issued for, or should have been returned to the CEO.' },
    rta66_1: { w: [["rta:66", "(1)"], ["rta:66", "(1aa)"], ["rta:66", "(1b)"]], defs: [], ref: 'rta:66', cite: 'RTA s 66(1), (1aa), (1b)', title: 'Preliminary breath test', txt: 'Require the driver or person in charge (or a person reasonably believed to have been) to provide a preliminary breath sample and wait. Call on the driver to stop and direct them to wait. Require the person to leave the vehicle to provide it.' },
    rta66_1a: { w: [["rta:66", "(1a)"]], defs: [], ref: 'rta:66', cite: 'RTA s 66(1a)', title: 'Preliminary breath test after a crash', txt: 'Where a vehicle has caused injury or property damage and the driver is unknown or in doubt: require any person reasonably believed to have possibly been the driver or person in charge to provide a preliminary breath sample.' },
    rta66_2: { w: [["rta:66", "(2)"]], defs: ["bac"], ref: 'rta:66', cite: 'RTA s 66(2)', title: 'Evidential breath or blood sample', txt: 'Triggers include a preliminary test indicating 0.05 or above; any alcohol for a s 62B or 64A person or s 64A(4) vehicle; refusal or inability on the preliminary test; reasonable grounds for s 63; and specified crash circumstances. Requires analysis breath or blood and accompanying police.' },
    rta66A: { w: [["rta:66A", "(1)"]], defs: ["assessment"], ref: 'rta:66A', cite: 'RTA s 66A / 66B', title: 'Drug impairment assessment and blood', txt: 'Where you reasonably believe the driver is, or was, impaired by something other than alcohol alone: require a drug impairment assessment (and on a crash with an unknown driver, any person who may have been the driver). Blood sample powers in s 66B.' },
    rta66C: { w: [["rta:66C", "(1)"], ["rta:66C", "(2)"]], defs: [], ref: 'rta:66C', cite: 'RTA s 66C', title: 'Preliminary oral fluid test', txt: 'Require the driver or person in charge (or a person reasonably believed to have been) to undergo a preliminary oral fluid test, wait, and leave the vehicle for it. Stop and direct to wait (s 66C(2)).' },
    rta66D: { w: [["rta:66D", "(1)"], ["rta:66D", "(3)"]], defs: ["pid"], ref: 'rta:66D', cite: 'RTA s 66D / 66E', title: 'Oral fluid sample for analysis', txt: 'Where the preliminary oral fluid test indicates an illicit drug, or is refused: require an oral fluid sample for drug testing, to accompany and wait. Not within 4 hours limit or where physically incapable (s 66D(3)). Blood instead: s 66E.' },
    rta71B: { w: [["rta:71B", "(1)"]], defs: [], ref: 'rta:71B', cite: 'RTA s 71B', title: 'Take the keys', txt: 'On suspicion of a s 63–64C offence: require immediate hand-over of all vehicle keys to you, or to a responsible authorised companion. Secure or move the vehicle. Return on request to an entitled, authorised and responsible person (may breath test them first).' },
    rta71BA: { w: [["rta:71BA", "(1)"]], defs: ["pid"], ref: 'rta:71BA', cite: 'RTA s 71BA', title: '24-hour driving prohibition notice', txt: 'Personally give a 24-hour prohibition notice where an oral fluid test indicates a prescribed illicit drug (s 66D(4)(b)), specified preliminary test circumstances apply, or the person refuses or fails a s 66C, 66D or 66E test.' },
    rta71C: { w: [["rta:71C", "(1)"], ["rta:71C", "(2)"], ["rta:71C", "(6)"]], defs: [], ref: 'rta:71C', cite: 'RTA s 71C', title: 'Two-month disqualification notice', txt: 'Following breath or blood analysis suggesting s 63 or 0.08 or above, or suspected s 67 or 67AD(4)/(6): personally give a disqualification notice of 2 months. Must be within 10 days (s 71C(6)). Record the time given and expiry; send particulars to the CEO.' },
    rta_dd_arrest: { w: [["rta:63", "(3A)"], ["rta:64", "(1)"], ["rta:64AB", "(1)"], ["rta:64B", "(6)"], ["rta:67", "(3A)"], ["rta:67AA", "(2)"], ["rta:67AB", "(2)"]], defs: [], ref: 'rta:64', cite: 'RTA ss 63(3A), 64(1), 64AB(1), 64B(6), 67(3A), 67AA(2), 67AB(2)', title: 'Arrest without warrant (drink and drug)', txt: 'Each of these offences carries its own power to arrest without warrant.' },
    rta57: { w: [["rta:57", "(1)"]], defs: [], ref: 'rta:57', cite: 'RTA s 57', title: 'Require the owner to help identify the driver', txt: 'Where use of a vehicle caused death or bodily harm, require the responsible person, or anyone entrusted with the vehicle, to give information that may identify the driver.' },
    rta49AB: { w: [["rta:49AB", "(1)"]], defs: ["aggravation"], ref: 'rta:49AB', cite: 'RTA s 49AB', title: 'Circumstances of aggravation', txt: 'Unlawful use without consent; never held a licence; licence refused, disqualified, cancelled or suspended (s 49(3) categories); wrong class; extraordinary licence breach; 30 km/h or more over the limit; escaping police pursuit.' }
  };

  window.LIB = { OFF, POW, PU: 50 };
})();
