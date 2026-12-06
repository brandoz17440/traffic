/* Roadside procedures.
   Section types:
     facts  — short statements from the loaded legislation, each with its reference (tap for wording)
     pow    — power cards from LIB.POW (wording attached)
     off    — offence cards from LIB.OFF
     pol    — WAPOL policy or procedure (kind 'pol'), or 28 Weeks content not verified against loaded legislation (kind 'unv')
     script — requirement wording from 28 Weeks
     guide  — the 28 Weeks no-authority-to-drive field guide
   28 Weeks text is copied from 28 Weeks of Legislation V17.0 (04/11/2026), page cited.
   chk = a note where the loaded legislation says something different or more. */
(function () {
  const SRC = '28 Weeks V17.0';
  window.PROC = [
    {
      id: 'breath', title: 'Breath and drug test requirements', sub: 'Powers, time limits, requirement wording', sign: 'drink', ctx: { s: 'rta', r: 'adr' },
      sections: [
        { t: 'facts', title: 'Time limits', items: [
          'Breath for analysis: not required if it could not be provided within 4 hours after the time the driving, attempted driving, use or management is believed to have taken place (RTA s 66(4)(b)).',
          'Blood instead of breath: not required, and not taken, if it cannot be taken within 4 hours of that time (RTA s 66(6)).',
          'Blood after a vehicle caused serious bodily harm (likely hospital attendance) or death: within 12 hours (RTA s 66(7), (8A), (8B), (8)).',
          'Drug impairment assessment: 4 hours (RTA s 66A(6)). Blood for drugs: 4 hours (RTA s 66B(4)). Oral fluid sample: 4 hours (RTA s 66D(3)).',
          'A BAC proved within 4 hours of the driving (12 hours for a s 66(8B) sample) is taken to be the BAC at the time of driving, unless the contrary is proved (RTA s 71(2)).'
        ] },
        { t: 'pow', title: 'Powers', ids: ['rta66_1', 'rta66_1a', 'rta66_2', 'rta66C', 'rta66D', 'rta66A', 'rta71B', 'rta71BA'] },
        { t: 'pol', kind: 'pol', src: SRC + ' p 249', title: 'Time of occurrence', blocks: [
          { p: 'The time of occurrence is the actual time that the driver of a vehicle comes under Police control. A driver comes under Police control when they are signalled to move into a designated area for the purpose of a preliminary breath test or in the case of vehicle stop when they have obeyed the direction to stop. A driver who ignores a direction stop and causes a pursuit situation is not under Police control until such time as the vehicle has come to a stop, no matter what the reason for the vehicle stopping' }],
          chk: 'The statutory limits run from the time the driving, attempted driving, use or management is believed to have taken place (RTA s 66(4)(b), (6); s 66A(6); s 66B(4); s 66D(3)). After a pursuit or a delayed stop, that time can be earlier than the time of occurrence.' },
        { t: 'script', src: SRC + ' pp 265–266', title: 'Requirement wording', items: [
          { h: 'Initial requirement', refs: 'RTA s 66(1)', text: '“I am Constable Smith the reason you have been stopped is for the purpose of a preliminary breath test. I require you to provide a sample of your breath and to wait at this place until that test is complete.”' },
          { h: 'Requirement to leave the vehicle and wait', refs: 'RTA s 66(1b)', text: '“For the purpose of the preliminary breath test I require you step from the vehicle and wait on the verge until the test is complete.”' },
          { h: 'Requirement and demonstration to do the preliminary breath test', refs: 'RTA s 66(1), (3)', text: '“This is a Lyon Alcometer, it is an apparatus approved by the Minister for the purpose of providing an indication as to the percentage of alcohol in your blood. I require you to blow through this mouthpiece in one long continuous breath until I tell you to stop like this (demonstrate) and wait at this place until the test has been completed”' },
          { h: 'Requirement to accompany', refs: 'RTA s 66(2)', text: '“I require you to provide a sample of your breath for analysis and for the purpose of that requirement I require you to accompany me to (name the police station) or place (name the place) and to wait there until the test is complete.”' },
          { h: 'Requirement following traffic crash', refs: 'RTA s 67(3)', text: '“("Mr., Mrs., Ms.) BROWN or (William BROWN), I believe you to be the driver of a vehicle that I believe has been involved in an incident occasioning death/GBH/bodily harm. This is Constable JACKSON, he/she is an authorised breath operator and I now require you to submit a sample of your breath for analysis, at his/her direction and, I require you to wait at this place until the analysis is completed. Failure to comply with the requirement is a crime and will make you liable, upon conviction, to a fine of any amount, to 14 years imprisonment and you being disqualified from holding or obtaining a driver’s license for a period of not less than 2 years.”',
            chk: 'The loaded RTA s 67(3) penalty is imprisonment for 14 years and disqualification of not less than 2 years; it states no fine. The summary conviction penalty (no death) is imprisonment for 18 months or a fine of 160 PU, and disqualification of not less than 18 months. Section 67(3)(b) requires the officer to advise the belief and explain the consequences.' }
        ] },
        { t: 'pol', kind: 'unv', src: SRC + ' pp 260–261', title: 'Preliminary oral fluid test: alcohol and drug procedure', blocks: [
          { p: 'With the introduction of new offences for drink and drug driving a person who returns an unlawful blood alcohol content, may now also be drug tested. Considerations for targeted drug testing include previous history for drug warnings or any other observations that a person may be impaired by drugs.' },
          { items: [
            'A preliminary oral fluid test must be taken in accordance with the manufacturer’s instructions and the Road Traffic (Drug Driving) Regulations 2007.',
            'A driver will be required to complete a preliminary breath test before undertaking a preliminary oral fluid test. Where a driver has undergone the breath testing process, irrespective of the result, you can require them to undergo a preliminary oral fluid test.',
            'Before undertaking this test, ensure you consider the driver’s history and any visible signs that suggest they may be impaired by drugs. If you believe the driver is impaired, consider utilising the provisions of s.66A and s.66B RTA to require a drug assessment/blood test.',
            'The requirement to undergo a preliminary oral fluid test may be placed on the driver at the roadside, or some other location (e.g., the breath room at the police station after the breath testing process).',
            'If the result is positive for illicit drugs, or the driver fails to comply with a requirement to undergo a preliminary oral fluid test, then the subject should be required to undergo an evidentiary oral fluid drug test.',
            'If the driver fails to comply with that subsequent requirement they can be charged with the more serious fail to comply offence.',
            'The apprehending officer should complete a Form BA5 - Breath/Drug Interview book prior to the confirmatory oral fluid drug test.'] },
          { p: 'A prosecution for a polydrug offence cannot commence until Chemistry Centre analysis results are received. If the analysis results do not indicate the presence of a prescribed illicit drug, the person will be prosecuted for the relevant alcohol only offence. The DN does not need to be amended. Still import the DN to Prosecution and map/link the appropriate charge.' }],
          chk: 'The Road Traffic (Drug Driving) Regulations 2007 are not loaded in this app. The RTA powers referred to (s 66A, 66B, 66C, 66D) are loaded: see the power cards above.' }
      ]
    },
    {
      id: 'dn', title: 'Disqualification notices', sub: 'Police-issued 2-month disqualification, revocation, driving under a notice', sign: 'licence', ctx: { s: 'rta', r: 'adr' },
      sections: [
        { t: 'facts', title: 'Key points', items: [
          'Prescribed grounds: after breath or blood analysis, reason to suspect s 63 or a BAC of 0.08 or above; or reason to suspect s 67 or s 67AD(4) or (6) (RTA s 71C(1)).',
          'Give the notice personally. Disqualification runs 2 months from receipt unless revoked (RTA s 71C(2), (3)).',
          'Time limit: within 10 days of the conduct, or of police receiving a blood analysis result; within 10 days of a s 67 or s 67AD(4) or (6) offence (RTA s 71C(6)).',
          'Write the time and date given and of expiry on the notice, and send particulars to the CEO (RTA s 71C(7), (9)).',
          'Revoke immediately if the breath equipment was faulty, no charge is laid within 1 month after the notice, or the charge is discontinued (RTA s 71E(1)).',
          'A provisional licence is suspended, not cancelled, while a disqualification notice is in force (RT(AD)A s 17(1)(b)).'
        ] },
        { t: 'pow', title: 'Powers', ids: ['rta71C', 'rta71E'] },
        { t: 'pol', kind: 'pol', src: SRC + ' p 266', title: 'Disqualification notice process', blocks: [
          { p: 'When a person commits a prescribed offence the alleged offender should be arrested and issued a disqualification notice (DN). The DN is created on DNMS within IMS against the person’s name in the involvement panel and printed off. A copy is served on the accused and a copy placed in the brief.' },
          { h: 'The following steps must be completed within 1 month after the DN has been served', items: ['A brief must be prepared in Prosecution', 'Be approved for court. If these steps are not done within 1 month, the DN has to be revoked.'] },
          { p: 'Police must provide the driver with a Revocation Notice as soon as the DN is revoked. This notice is generated by DNMS. A revocation can only be approved by a Sergeant or above.' }],
          chk: 'RTA s 71E(1)(b) ties revocation to a charge not being laid within 1 month after the notice was given.' },
        { t: 'off', title: 'Driving under a disqualification notice', lead: 'A person given a notice is disqualified (RTA s 71D(1)), so driving falls under s 49(1)(a) with s 49(3)(b): arrest without warrant (s 49(3)) and impound (s 79A).', ids: ['rta49_3'] }
      ]
    },
    {
      id: 'natd', title: 'No authority to drive: field guide', sub: 'Charge, action and seizure by situation', sign: 'licence', ctx: { s: 'rta', r: 'adr' },
      sections: [
        { t: 'facts', title: 'Legislation', items: [
          'Offence: driving a motor vehicle on a road while not authorised under RT(AD)A Part 2 (RTA s 49(1)(a)).',
          'Higher penalty, arrest without warrant: refused, disqualified, ceased to hold, suspended, alcohol offender, or fines enforcement (RTA s 49(3)).',
          'Impounding offence (driver’s licence): s 49(1)(a) by a person in s 49(3)(a), (b), (ca), (c) or (da), and RT(AD)A s 38(1)(a). Seize and impound within 28 days unless impracticable (RTA s 78A(1), s 79A).',
          'Fines enforcement: caution and necessity permit in place of a charge in limited cases (RTA s 49A).'
        ] },
        { t: 'pow', title: 'Power', ids: ['rta49A'] },
        { t: 'guide', src: SRC + ' pp 240–245', note: 'Infringement amounts in this guide match RT(A)R r 23 and the RT(AD)R modified penalties loaded in this app. Offence codes and brief types are WAPOL practice and were not checked.', groups: [
          { h: 'Never held WA MDL', rows: [
            { n: 'No Authority to Drive (Never Held)', leg: 'RTA s 49(1)(a)', act: 'Summons Brief', sz: 'No', d: 'Any person who has never held any form of driver’s licence in WA or any other jurisdiction, or a learner driver* driving without an instructor, or a learner driver* driving with an instructor not seated in the correct position. *Only if they have never held a driver’s licence of any description.' },
            { n: 'No Authority to Drive (Never held and subject to disqualification)', leg: 'RTA s 49(1)(a) & 49(3)(b)', act: 'Summons Brief / Arrest Brief', sz: 'Yes', d: 'Any person who has never held a driver’s licence in any jurisdiction and is subject to any additional disqualification (excluding fines) from driving.' },
            { n: 'No Authority to Drive (WA resident with an interstate licence that has failed to obtain WA licence)', leg: 'RTA s 49(1)(a); RT(AD)R r 59, r 61', act: 'Summons Brief or Infringement (Code 703, $100)', sz: 'No', d: 'Any person who can be shown to have usually resided in WA for more than 3 months and has not obtained a WA driver’s licence (r.61(3)). This does not apply to a holder of a Defence Force member or family member card (r.61(3A)). To prove this, it would be necessary to demonstrate, beyond reasonable doubt, that the person had lived exclusively in WA for at least that period and had no intention of returning to their state of origin. This can be a difficult charge to prove and extensive inquiries may be necessary to negate any defences to the charge.' },
            { n: 'No Authority to Drive (WA resident with an overseas licence failed to obtain WA licence)', leg: 'RTA s 49(1)(a); RT(AD)R r 60, r 61', act: 'Summons Brief or Infringement (Code 703, $100)', sz: 'No', d: 'Any person from another country who holds a permanent visa and can be shown to have usually resided in WA for more than 3 months since the visa was granted, and has not obtained a WA driver’s licence (r.61(4)). To prove this, it is necessary to demonstrate, beyond reasonable doubt, that the person had lived exclusively in WA for at least that period and that they had been granted permanent residency status. It is not sufficient for the person to be the holder of a student visa or any other visa. This can be a difficult charge to prove and extensive inquiries may be necessary to negate any defences to the charge.' },
            { n: 'No Authority to Drive (Expired overseas or interstate MDL)', leg: 'RTA s 49(1)(a)', act: 'Summons Brief or Infringement (Code 699, $100)', sz: 'No', d: 'Any person from another jurisdiction driving with an expired overseas or interstate driver’s licence. Policy is not to issue an infringement where the offender has displayed an inability to drive the relevant vehicle.' }
          ] },
          { h: 'Breaching conditions', rows: [
            { n: 'No Authority to Drive (Incorrect class)', leg: 'RTA s 49(1)(a)', act: 'Infringement (2 PU, $100) or Summons Brief', sz: 'No', d: 'Any person who holds a driver’s licence but not for the class of vehicle they are currently driving.' },
            { n: 'No Authority to Drive (Breach condition of Schedule 7 RT(AtD)Regs 2014)', leg: 'RTA s 49(1)(a); RT(AD)R r 35(1)', act: 'Infringement (2 PU, $100) or Summons Brief', sz: 'No', d: 'Any person who contravenes any conditions imposed on a driver’s licence as listed in Schedule 7 of the Road Traffic (Authorisation to Drive) Regulations 2014. The licence does not authorise driving while a Schedule 7 condition is breached (r.35(1)). Schedule 7 conditions: A – Automatic transmission; B – Automatic or synchromesh transmission; E – Learner approved motorcycle or moped; I – Approved alcohol interlock device; N – Moped; S – Corrective eye lenses; Z – Not authorised to drive with a BAC of 0.02g/100ml or above' },
            { n: 'Breach MDL Conditions (Not Schedule 7)', leg: 'RT(AD)R r 35(2)', act: 'Infringement (1 PU, $50) or Summons Brief (6 PU first offence, 12 PU subsequent)', sz: 'No', d: 'Any person who contravenes any condition imposed on a driver’s licence apart from those listed under Schedule 7 (see above).' }
          ] },
          { h: 'Novice drivers', rows: [
            { n: 'No Authority to Drive (Breach night time restricted Type 1A novice driver)', leg: 'RTA s 49(1)(a); RT(AD)R r 10', act: 'Summons Brief or Infringement (Code 698, $200, 2 points)', sz: 'No', d: 'Any type 1A novice driver (licence held for less than 6 months) driving between 2400 hours and 0500hrs, unless the driving is in the course of their employment or travel to and from their employment or schooling by the shortest practicable route.' },
            { n: 'No Authority to Drive (Breach passenger restriction Type 1A novice driver)', leg: 'RTA s 49(1)(a); RT(AD)R r 11', act: 'Summons Brief or Infringement (4 PU, $200, 2 points)', sz: 'No', d: 'Any type 1A novice driver carrying more than 1 passenger, unless a passenger is an experienced driver, each additional passenger is immediate family, or the passengers are carried for employment with a signed employer document.' },
            { n: 'Learner driver exceeding 100km/hr', leg: 'RT(AD)R r 48(2); r 47(3)(b)', act: 'Summons Brief or Infringement (Code 2443, $100)', sz: 'No', d: 'Any learner driver who exceeds 100km/hr (to exceed 100km/h is a breach of the conditions of the Learner Permit).' },
            { n: 'Learner driver drive without instructor', leg: 'RTA s 49(1)(a)', act: 'Summons Brief', sz: 'No', d: 'See No Authority to Drive (Never Held).' },
            { n: 'Learner driver drive with instructor not seated in correct location', leg: 'RTA s 49(1)(a)', act: 'Summons Brief', sz: 'No', d: 'See No Authority to Drive (Never Held). Unless the contrary is shown, a person is taken to be the instructor if seated beside the learner driver, or where there is no seat beside the learner, in the nearest forward-facing seat or standing near the learner. For a motorcycle, a person riding in an attached sidecar or on the pillion seat is taken to be the instructor (s.49AA(1) RTA 1974).' },
            { n: 'Contravened a condition of a learner’s permit', leg: 'RT(AD)R r 48(2)', act: 'Summons Brief or Infringement (Code 2442, $100)', sz: 'No', d: 'Any learner driver who contravenes a condition on their learners permit, other than exceeding 100km/h, driving without an instructor or driving without an instructor seated in the correct location.' }
          ] },
          { h: 'Disqualified / suspended', rows: [
            { n: 'No Authority to Drive (Disqualified from holding or obtaining)', leg: 'RTA s 49(1)(a) & (3)(b)', act: 'Summons Brief / Arrest Brief', sz: 'Yes', d: 'Any person whose driver’s licence is disqualified. This includes all matters where a driver’s licence is disqualified by a court in any Australian jurisdiction. It also includes any person whose driver’s licence is subject to a Disqualification Notice issued by Police. If a person is driving while under another form of suspension or disqualification (except fines suspension) use the other appropriate complaint wording, even if the person is ALSO subject to a Disqualification Notice. Officers should include all suspensions/disqualifications in the Statement of Material Facts.' },
            { n: 'No Authority to Drive (Fine Suspended)', leg: 'RTA s 49(1)(a) & (3)(d)', act: 'Summons Brief / Arrest Brief', sz: 'No', d: 'Any person whose driver’s licence is disqualified due to fines suspension. To successfully prosecute a driver you will need proof that the driver was aware that their licence was subject to fines suspension at the time of driving.' },
            { n: 'No Authority to Drive (Demerit Point Suspension)', leg: 'RTA s 49(1)(a) & (3)(c)', act: 'Summons Brief / Arrest Brief', sz: 'Yes', d: 'Any person whose driver’s licence is suspended due to Demerit Point Suspension. A person subject of the Excessive Demerit Point Notice (EDPN) is required to produce photographic identification prior to service of the EDPN, therefore it is extremely unlikely that the driver would be unaware of their Demerit Point Suspension.',
              chk: 'Under the loaded RT(AD)A ss 49(4), 50(4), a person given an excessive demerit points notice is disqualified from holding or obtaining a driver’s licence. That points to RTA s 49(3)(b) (disqualified), not (3)(c) (suspended). Penalty, arrest and impounding are the same for both.' },
            { n: 'No Authority to Drive (Suspended by the CEO of DoT)', leg: 'RTA s 49(1)(a) & (3)(c)', act: 'Summons Brief / Arrest Brief', sz: 'Yes', d: 'Any person whose driver’s licence is suspended by the CEO of Department of Transport (including medical conditions).' },
            { n: 'No Authority to Drive (Cancelled)', leg: 'RTA s 49(1)(a) & (3)(ca)', act: 'Summons Brief / Arrest Brief', sz: 'Yes', d: 'Any person whose driver’s licence is cancelled*, including cancellation by the CEO of Department of Transport (this includes medical conditions). *Where a person is under a current disqualification, use the relevant charge.' },
            { n: 'No Authority to Drive (Cancelled - disqualification period expired but licence not renewed)', leg: 'RTA s 49(1)(a) & (3)(ca)', act: 'Summons Brief / Arrest Brief', sz: 'Yes', d: 'Any person whose driver’s licence has not been renewed after a period of cancellation.' },
            { n: 'No Authority to Drive (Applied but refused)', leg: 'RTA s 49(1)(a) & (3)(a)', act: 'Summons Brief / Arrest Brief', sz: 'Yes', d: 'Any person who has had an application for a driver’s licence refused in any Australian jurisdiction.' },
            { n: 'No Authority to Drive (Alcohol interlock)', leg: 'RTA s 49(1)(a) & (3)(da); RT(AD)R r 69B', act: 'Summons Brief / Arrest Brief', sz: 'Yes', d: 'Any alcohol offender who drives with no authorisation to drive, or who drives in breach of condition I (alcohol interlock) (r.69B).' }
          ] },
          { h: 'Other', rows: [
            { n: 'No Authority to Drive (Expired)', leg: 'RTA s 49(1)(a)', act: 'Infringement (2 PU, $100) / Summons Brief', sz: 'No', d: 'Any person whose Australian driver’s licence has expired.' },
            { n: 'Drove contrary to specified time, purpose, locality or road on an extraordinary licence', leg: 'RT(AD)A s 38(1)(a)', act: 'Summons Brief', sz: 'No', d: 'Any person driving a motor vehicle at a time, for a purpose, or in a locality or on roads other than as specified in their extraordinary licence.',
              chk: 'RT(AD)A s 38(1)(a) is an impounding offence (driver’s licence) (RTA s 78A(1)); RTA s 79A(1) requires the vehicle to be seized and impounded within 28 days unless impracticable. 28 Weeks p 232 also describes it as impoundable.' },
            { n: 'Drove other than as authorised by an extraordinary licence', leg: 'RT(AD)A s 38(1)(b)', act: 'Summons Brief', sz: 'No', d: 'Any person driving a vehicle not authorised by their extraordinary driver’s licence.' },
            { n: 'Drove contrary to other condition of an extraordinary licence', leg: 'RT(AD)A s 38(1)(c)', act: 'Summons Brief', sz: 'No', d: 'Any person driving contrary to the conditions on their extraordinary driver’s licence, other than time, purpose, locality or road.' },
            { n: 'Fail to display P plates', leg: 'RT(AD)R r 36(1)', act: 'Infringement (2 PU, $100) or Summons Brief', sz: 'No', d: 'Any provisional licence holder driving without P plates readily visible from the front and rear. Does not apply to a police officer driving in the course of duty (r.36(2)).' },
            { n: 'Fail to display L plates', leg: 'RT(AD)R r 49(1)', act: 'Infringement (1 PU, $50) or Summons Brief', sz: 'No', d: 'Any person driving while learning without L plates readily visible from the front and rear. The person in charge of the vehicle (the instructor) must also ensure L plates are displayed (r.49(3)).' },
            { n: 'Fail to carry or produce interstate or overseas licence', leg: 'RT(AD)R r 63', act: 'Infringement (3 PU, $150) or Summons Brief', sz: 'No', d: 'Any person whose authority to drive depends on an interstate or overseas licence who does not carry the licence document while driving, or does not produce it when directed by a police officer.' }
          ] }
        ] }
      ]
    }
  ];
})();
