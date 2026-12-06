/* Workflow definitions.
   Each question: id, q, help?, type ('one' | 'many' | 'num'), opts [[value, label, hint?]], show(a) → bool.
   assess(a) returns { off: [{id, why, hl?}], pow: [ids], info: [strings], none?: string }.
   hl = row label to highlight in the penalty table (first / subsequent). */
(function () {
  const has = (arr, v) => Array.isArray(arr) && arr.includes(v);
  const priorRow = (a, rows3) => (a.prior === '2' ? rows3[2] : a.prior === '1' ? rows3[1] : rows3[0]);

  /* ───────────── 1. DRIVER LICENCE ───────────── */
  const licence = {
    id: 'licence', title: 'Driver licence', sub: 'Unlicensed, suspended, disqualified, L and P rules, interstate', sign: 'licence',
    questions: [
      { id: 'status', defs: ["adl", "extraordinary", "s49_3", "penaltyLaws"], q: 'What is the driver’s authority to drive?', type: 'one', opts: [
        ['valid', 'Current WA driver’s licence'],
        ['learner', 'WA learner’s permit'],
        ['interstate', 'Interstate Australian licence'],
        ['overseas', 'Overseas licence'],
        ['extra', 'Extraordinary licence'],
        ['never', 'Never held any licence'],
        ['expired', 'Licence expired, not renewed'],
        ['surr', 'Licence voluntarily surrendered'],
        ['refused', 'Applied and was refused', 's 49(3)(a)'],
        ['disq', 'Disqualified (court, notice or demerits)', 's 49(3)(b)'],
        ['ceased', 'Licence cancelled or otherwise ceased', 's 49(3)(ca)'],
        ['susp', 'Licence suspended (not fines)', 's 49(3)(c)'],
        ['fines', 'Suspended or disqualified for unpaid fines (FPINEA s 19/43)', 's 49(3)(d)']
      ] },
      { id: 'classok', defs: ["classes"], q: 'Does the licence or permit class cover this vehicle (including any trailer)?', help: 'Classes R, C, LR, MR, HR, HC, MC: see Licence classes tool.', type: 'one',
        show: (a) => ['valid', 'learner', 'interstate', 'overseas', 'extra'].includes(a.status),
        opts: [['yes', 'Yes'], ['no', 'No: wrong class']] },
      { id: 'ptype', defs: ["provisional", "novice", "novice1a"], q: 'Licence type', type: 'one', show: (a) => a.status === 'valid',
        opts: [['full', 'Full (not provisional)'], ['p1a', 'Red P: novice type 1A (held < 6 months)'], ['p', 'Green P: other provisional']] },
      { id: 'night', defs: ["employment"], q: 'Driving between midnight and 5 am?', type: 'one', show: (a) => a.ptype === 'p1a',
        opts: [['no', 'No'], ['exempt', 'Yes: employment, or shortest route to/from work or schooling (r 10)'], ['yes', 'Yes: no exemption']] },
      { id: 'pass', defs: ["experienced", "family"], q: 'Carrying more than 1 passenger?', type: 'one', show: (a) => a.ptype === 'p1a',
        opts: [['no', 'No'], ['exempt', 'Yes: experienced driver (4+ yrs) aboard, immediate family, or employer document (r 11)'], ['yes', 'Yes: no exemption']] },
      { id: 'pplates', defs: ["provisional"], q: 'P plates displayed front and rear?', type: 'one', show: (a) => a.ptype === 'p1a' || a.ptype === 'p',
        opts: [['yes', 'Yes'], ['no', 'No']] },
      { id: 'pwrong', q: 'P plate displayed by a non-provisional driver?', type: 'one', show: (a) => a.ptype === 'full',
        opts: [['no', 'No'], ['yes', 'Yes']] },
      { id: 'lacc', defs: ["instructorQual", "learnerDriver"], q: 'Accompanied by a qualified instructor beside them?', help: 'Licence held 4+ years (2+ years for a moped), or an approved youth course instructor (r 43).', type: 'one', show: (a) => a.status === 'learner',
        opts: [['yes', 'Yes'], ['no', 'No']] },
      { id: 'lplates', q: 'L plates displayed front and rear?', type: 'one', show: (a) => a.status === 'learner',
        opts: [['yes', 'Yes'], ['no', 'No']] },
      { id: 'lspeed', q: 'Learner exceeding 100 km/h?', type: 'one', show: (a) => a.status === 'learner',
        opts: [['no', 'No'], ['yes', 'Yes']] },
      { id: 'cond', defs: ["sch7", "alcoholOffender"], q: 'Is a licence condition being breached?', type: 'one', show: (a) => ['valid', 'interstate', 'overseas', 'extra'].includes(a.status),
        opts: [['none', 'No'], ['sch7', 'Schedule 7 condition (A, B, E, N, S or Z)'], ['I', 'Condition I: no working alcohol interlock'], ['other', 'Another condition']] },
      { id: 'resident', defs: ["recog"], q: 'Has the driver usually lived in WA for more than 3 months?', type: 'one', show: (a) => a.status === 'interstate',
        opts: [['no', 'No'], ['yes', 'Yes'], ['defence', 'Yes, but holds a Defence Force member/family card (r 61(3A))']] },
      { id: 'carry', q: 'Carrying and produced the interstate licence?', type: 'one', show: (a) => a.status === 'interstate',
        opts: [['yes', 'Yes'], ['no', 'No']] },
      { id: 'visa', defs: ["recog"], q: 'Holds a permanent visa and has lived in WA more than 3 months since it was granted?', type: 'one', show: (a) => a.status === 'overseas',
        opts: [['no', 'No'], ['yes', 'Yes']] },
      { id: 'elbreach', defs: ["extraordinary"], q: 'Driving outside the time, purpose, area or conditions of the extraordinary licence?', type: 'one', show: (a) => a.status === 'extra',
        opts: [['no', 'No'], ['yes', 'Yes']] },
      { id: 'produce', q: 'Failed to produce licence or permit when directed?', type: 'one', show: (a) => ['valid', 'learner', 'extra'].includes(a.status),
        opts: [['no', 'No'], ['yes', 'Yes']] },
      { id: 'details', q: 'Refused, or gave false, personal details when directed?', type: 'one',
        opts: [['no', 'No'], ['yes', 'Yes']] },
      { id: 'employ', q: 'Did another person employ or permit this driver to drive?', type: 'one',
        show: (a) => ['never', 'expired', 'surr', 'refused', 'disq', 'ceased', 'susp', 'fines'].includes(a.status) || a.classok === 'no',
        opts: [['no', 'No / unknown'], ['yes', 'Yes']] },
      { id: 'prior', q: 'Prior conviction for the same offence?', type: 'one',
        opts: [['0', 'None known'], ['1', 'Yes: one or more']] }
    ],
    assess(a) {
      const r = { off: [], pow: ['rtaa39', 'rtaa32', 'rtaa33'], info: [] };
      const sub = a.prior === '1' ? 'Subsequent offence' : 'First offence';
      const cat3 = { refused: '(a)', disq: '(b)', ceased: '(ca)', susp: '(c)' }[a.status];
      let unauth = false, why = '';
      if (cat3) {
        r.off.push({ id: 'rta49_3', why: `s 49(3)${cat3} applies.`, hl: sub });
        r.pow.push('rta79A', 'cia128'); unauth = true;
      } else if (a.status === 'fines') {
        r.off.push({ id: 'rta49_3d', why: 'Not authorised because of fines enforcement.' });
        r.pow.push('rta49A', 'cia128'); unauth = true;
      } else if (a.cond === 'I') {
        r.off.push({ id: 'rta49_3', why: 'Alcohol offender driving in breach of condition I: s 49(3)(da) via RT(AD)R r 69B.', hl: sub });
        r.pow.push('rta79A', 'cia128'); unauth = true;
      } else {
        if (['never', 'expired', 'surr'].includes(a.status)) { unauth = true; why = { never: 'Never held a licence.', expired: 'Licence expired: s 49(3)(ca)(ii) excludes expiry.', surr: 'Surrendered: s 49(3)(ca)(i) excludes surrender.' }[a.status]; }
        if (a.classok === 'no') { unauth = true; why = 'Licence class does not authorise this vehicle (RT(AD)R r 8).'; }
        if (a.status === 'learner' && a.lacc === 'no') { unauth = true; why = 'Unaccompanied learner: permit does not authorise the driving (r 48(1)).'; }
        if (a.cond === 'sch7') { unauth = true; why = 'Schedule 7 condition breached: no authorisation (r 35(1)).'; }
        if (a.status === 'interstate' && a.resident === 'yes') { unauth = true; why = 'Interstate licence holder usually resident in WA > 3 months (r 61(3)).'; }
        if (a.status === 'overseas' && a.visa === 'yes') { unauth = true; why = 'Permanent visa holder resident > 3 months since grant (r 61(4)).'; }
        const novice = a.ptype === 'p1a' && (a.night === 'yes' || a.pass === 'yes');
        if (novice && !unauth) {
          r.off.push({ id: 'rta49_novice', why: a.night === 'yes' ? 'Novice type 1A driving midnight–5 am without exemption (r 10).' : 'Novice type 1A carrying more than 1 passenger without exemption (r 11).', hl: sub });
        } else if (unauth) {
          r.off.push({ id: 'rta49_a', why, hl: sub });
        }
        if (novice || unauth) r.pow.push('rtaa42');
      }
      if (unauth) r.pow.push('rtaa42');
      if (a.employ === 'yes' && (unauth || r.off.length)) r.off.push({ id: 'rta49_b', why: 'For the person who employed or permitted the driving.' });
      if (a.status === 'extra' && a.elbreach === 'yes') { r.off.push({ id: 'rtada38', why: 'Driving outside the extraordinary licence.' }); r.pow.push('rta79A'); }
      if (a.cond === 'other') r.off.push({ id: 'adr35', why: 'Non-Schedule 7 condition breached.', hl: sub });
      if (a.pplates === 'no') r.off.push({ id: 'adr36_1', why: 'Provisional licence holder without P plates.' });
      if (a.pwrong === 'yes') r.off.push({ id: 'adr36_6', why: 'Non-provisional driver displaying P plates.' });
      if (a.status === 'learner') {
        if (a.lplates === 'no') { r.off.push({ id: 'adr49_1', why: 'Learner without L plates.' }); r.off.push({ id: 'adr49_3', why: 'For the instructor in charge of the vehicle.' }); }
        if (a.lspeed === 'yes') r.off.push({ id: 'adr48', why: 'Learner over 100 km/h (r 47(3)(b)).' });
      }
      if (a.status === 'interstate' && a.carry === 'no') r.off.push({ id: 'adr63', why: 'Interstate licence not carried or produced.', hl: sub });
      if (a.produce === 'yes') r.off.push({ id: 'rtaa33', why: 'Failed to produce on direction.' });
      if (a.details === 'yes') r.off.push({ id: 'rtaa32', why: 'Personal details refused or false.' });
      if (a.status === 'valid' && a.ptype === 'p1a' && a.night === 'yes') r.info.push('The CEO (not police) may issue a permit to a novice type 1A found driving between midnight and 5 am (RT(AD)R r 57(3)).');
      if (a.status === 'interstate' && a.resident === 'defence') r.info.push('Defence Force card holders keep interstate recognition beyond 3 months, but must carry the card (r 61(3A), r 63).');
      if (unauth) r.info.push('If this driver also commits a Division 1 driving offence (e.g. s 59, 59A, 61), unlicensed status is a circumstance of aggravation (s 49AB(1)(aa)–(ad)).');
      r.pow = [...new Set(r.pow)];
      if (!r.off.length) r.none = 'No licence offence identified from these answers.';
      return r;
    }
  };

  /* ───────────── 2. VEHICLE LICENCE & DEFECTS ───────────── */
  const vehicle = {
    id: 'vehicle', title: 'Vehicle licence & defects', sub: 'Unlicensed vehicle, interstate rego, defect notices, plates', sign: 'plate',
    questions: [
      { id: 'rego', defs: ["owner", "responsible"], q: 'Vehicle licence (rego) status', type: 'one', opts: [
        ['current', 'WA: current'],
        ['exp15', 'WA: expired 15 days or less'],
        ['expired', 'WA: expired more than 15 days'],
        ['cancsusp', 'WA: cancelled or suspended'],
        ['never', 'Never licensed'],
        ['permit', 'Unlicensed: on a s 13 permit or s 13(2) plates'],
        ['inter', 'Interstate registered']
      ] },
      { id: 'interStatus', q: 'Interstate registration status', help: 'Use the Rego Check Hub to open that state’s official check.', type: 'one', show: (a) => a.rego === 'inter',
        opts: [['current', 'Current'], ['expired', 'Expired or cancelled'], ['unknown', 'Not yet checked']] },
      { id: 'resident', defs: ["responsible"], q: 'Is a responsible person (owner) ordinarily resident in WA?', type: 'one', show: (a) => a.rego === 'inter',
        opts: [['no', 'No'], ['yes', 'Yes']] },
      { id: 'permitOk', q: 'Being used within the permit or plate requirements?', type: 'one', show: (a) => a.rego === 'permit',
        opts: [['yes', 'Yes'], ['no', 'No']] },
      { id: 'vtype', defs: ["light", "heavy", "gvm"], q: 'Vehicle type', type: 'one',
        opts: [['light', 'Light vehicle (GVM 4.5 t or less)'], ['mc', 'Motorcycle'], ['heavy', 'Heavy vehicle (GVM over 4.5 t)']] },
      { id: 'mc2y', q: 'Has the motorcycle been unlicensed, unpermitted and unplated for the whole past 2 years?', type: 'one',
        show: (a) => a.vtype === 'mc' && ['expired', 'never', 'cancsusp'].includes(a.rego),
        opts: [['no', 'No / unknown'], ['yes', 'Yes']] },
      { id: 'defect', defs: ["defect"], q: 'Defects', type: 'many', opts: [
        ['found', 'Vehicle has a defect (fails a vehicle standard)'],
        ['dnDriven', 'Driven contrary to an existing defect notice'],
        ['dnRemoved', 'Defect sticker or notice removed or damaged'],
        ['dirFail', 'Failed to comply with a direction to move it (s 71(2))']
      ] },
      { id: 'plates', q: 'Number plates', type: 'many', opts: [
        ['notFixed', 'Not rigidly fixed or not displayed as required'],
        ['obscured', 'Unreadable, bent, covered, or obscuring device'],
        ['painted', 'Painted or interfered with'],
        ['wrong', 'Not issued for this vehicle, or not for a current licence']
      ] },
      { id: 'radar', q: 'Radar detector fitted or in the vehicle?', type: 'one', opts: [['no', 'No'], ['yes', 'Yes']] },
      { id: 'transfer', q: 'Ownership change not notified?', type: 'many', opts: [
        ['new', 'New owner: more than 14 days'],
        ['old', 'Former owner: more than 7 days']
      ] },
      { id: 'prior', q: 'Prior conviction for the same offence?', type: 'one', opts: [['0', 'None known'], ['1', 'Yes']] }
    ],
    assess(a) {
      const r = { off: [], pow: ['rtaa39', 'rtaa52'], info: [] };
      const sub = a.prior === '1' ? 'Subsequent offence' : 'First offence';
      let unl = false, why = '';
      if (['expired', 'cancsusp', 'never'].includes(a.rego)) { unl = true; why = { expired: 'Expired more than 15 days.', cancsusp: 'Licence cancelled or suspended: not current.', never: 'No licence granted.' }[a.rego]; }
      if (a.rego === 'permit' && a.permitOk === 'no') { unl = true; why = 'Used outside the s 13 permit or plate requirements (s 4(4)).'; }
      if (a.rego === 'inter') {
        if (a.interStatus === 'expired') { unl = true; why = 'Interstate registration not current, so use is not authorised under that law (s 4(5)).'; }
        else if (a.resident === 'yes') { unl = true; why = 'Responsible person ordinarily resident in WA: the s 4(5) exemption does not apply.'; }
        if (a.interStatus === 'unknown') r.info.push('Check the interstate registration with the Rego Check Hub before deciding on s 4(2).');
      }
      if (a.rego === 'exp15') r.info.push('Within 15 days of expiry: no s 4(2) offence (s 4(3); RT(V)R r 16).');
      if (unl) {
        const o = { id: 'rtva4', why };
        if (a.vtype !== 'light') o.mpNote = 'The RT(A)R r 22 infringement entry covers light vehicles only.';
        r.off.push(o);
        if (a.vtype === 'mc' && a.mc2y === 'yes') r.pow.push('rta80O');
      }
      const d = a.defect || [];
      if (d.includes('found')) r.pow.push('rtva71');
      if (d.includes('dnDriven')) r.off.push({ id: 'rtva75_1', why: 'Driven contrary to the defect notice.' });
      if (d.includes('dnRemoved')) r.off.push({ id: 'rtva73', why: 'Sticker or notice removed or damaged.' });
      if (d.includes('dirFail')) r.off.push({ id: 'rtva75_3', why: 'Direction under s 71(2) not complied with.' });
      const p = a.plates || [];
      if (p.includes('notFixed')) r.off.push({ id: 'rtvr119', why: 'Plates not fixed or displayed.', hl: sub });
      if (p.includes('obscured')) r.off.push({ id: 'rtvr120', why: 'Plate unreadable or obscured.' });
      if (p.includes('painted')) r.off.push({ id: 'rtvr121', why: 'Plate painted or interfered with.', hl: sub });
      if (p.includes('wrong')) r.pow.push('rtvr122');
      if (a.radar === 'yes') r.off.push({ id: 'rta81G', why: 'Radar detector.', hl: sub, heavy: a.vtype === 'heavy' });
      const t = a.transfer || [];
      if (t.includes('new')) r.off.push({ id: 'rtva10_2', why: 'New owner did not notify.' });
      if (t.includes('old')) r.off.push({ id: 'rtva10_1', why: 'Former owner did not notify.' });
      r.info.push('Third-party (CTP) insurance offences sit in the Motor Vehicle (Third Party Insurance) Act 1943, which is not loaded in this app.');
      r.pow = [...new Set(r.pow)];
      if (!r.off.length) r.none = 'No vehicle licence or defect offence identified from these answers.';
      return r;
    }
  };

  /* ───────────── 3. DRINK & DRUG DRIVING ───────────── */
  const drink = {
    id: 'drink', title: 'Drink & drug driving', sub: 'BAC bands, drugs, refusals, notices and arrest', sign: 'drink',
    questions: [
      { id: 'who', defs: ["s64Aperson", "novice", "extraordinary", "recentDisq", "alcoholOffender"], q: 'Does s 64A(1) apply to the driver?', type: 'one', opts: [
        ['no', 'No: standard driver'],
        ['novice', 'Novice driver (held a licence less than 2 years)'],
        ['extra', 'Extraordinary licence holder'],
        ['disq', 'Disqualified or cancelled for s 63/67/67AD(6), or 2nd s 64/64B(3)/67AD(4)'],
        ['recent', 'Recently disqualified driver (within 3 years)'],
        ['interlock', 'Alcohol offender (interlock scheme)']
      ] },
      { id: 'veh', defs: ["s64Aveh"], q: 'Is it a s 64A(4) vehicle?', type: 'one', opts: [
        ['no', 'No'],
        ['bus', 'Seats more than 12 adults and carrying passengers'],
        ['hire', 'Carrying passengers for hire or reward'],
        ['gcm', 'GCM 22.5 t or more'],
        ['dg', 'Prescribed vehicle carrying dangerous goods']
      ] },
      { id: 'pbt', q: 'Preliminary breath test', type: 'one', opts: [
        ['nd', 'Not done'], ['done', 'Provided'], ['refused', 'Refused, failed or insufficient sample']
      ] },
      { id: 'bac', defs: ["bac"], q: 'Evidential breath or blood result (g/100 mL)', help: 'Leave blank if not analysed. Enter 0 for nil.', type: 'num', min: 0, max: 0.6, step: 0.001,
        show: (a) => a.evid !== 'refused' },
      { id: 'evid', q: 'Evidential breath, blood or accompany requirement (s 66)', type: 'one',
        opts: [['ok', 'Complied / not required'], ['refused', 'Refused or failed to comply']] },
      { id: 'injury', q: 'Was the person advised of a death or injury crash and the consequences of refusing (s 67(3)(b))?', type: 'one', show: (a) => a.evid === 'refused',
        opts: [['no', 'No'], ['yes', 'Yes']] },
      { id: 'drug', defs: ["pid", "sampleTaker"], q: 'Drug testing', type: 'one', opts: [
        ['nd', 'Not done'],
        ['neg', 'Negative'],
        ['pos', 'Prescribed illicit drug present (oral fluid or blood)'],
        ['refused', 'Refused oral fluid, blood or to accompany (s 66D/66E or 66B)']
      ] },
      { id: 'impair', defs: ["assessment"], q: 'Drug impairment (s 66A)', type: 'one', opts: [
        ['nd', 'Not assessed'], ['imp', 'Assessment indicates impairment by drugs'], ['refused', 'Refused assessment or s 66B blood']
      ] },
      { id: 'dui', q: 'Incapable of proper control (s 63)?', type: 'one', opts: [
        ['no', 'No'], ['alc', 'Yes: alcohol'], ['drug', 'Yes: drugs'], ['both', 'Yes: alcohol and drugs']
      ] },
      { id: 'holiday', defs: ["holiday"], q: 'Holiday period (demerit doubling)?', help: 'RT(AD)R r 67: long weekends, Easter (5 days), Christmas (17 days from the last Friday before Christmas Day).', type: 'one',
        opts: [['no', 'No'], ['yes', 'Yes']] },
      { id: 'prior', q: 'Prior relevant convictions', type: 'one', opts: [['0', 'None known'], ['1', 'One'], ['2', 'Two or more']] }
    ],
    assess(a) {
      const r = { off: [], pow: ['rta66_1'], info: [] };
      const sp = a.who && a.who !== 'no';
      const sv = a.veh && a.veh !== 'no';
      const bac = a.bac === '' || a.bac == null ? null : Number(a.bac);
      const p3 = ['First offence', 'Second offence', 'Subsequent offence'];
      const pcol = a.prior === '2' ? 2 : a.prior === '1' ? 1 : 0;
      const drugPos = a.drug === 'pos';
      const add = (id, why, extra) => r.off.push(Object.assign({ id, why, bac, col: pcol, hol: a.holiday === 'yes' }, extra || {}));

      if (a.pbt === 'refused' && a.evid !== 'refused') add('rta67A', 'Preliminary breath test refused or failed.', { hl: a.prior !== '0' ? 'Subsequent offence' : 'First offence' });
      if (a.pbt && a.pbt !== 'nd') r.pow.push('rta66_2');

      if (a.evid === 'refused') {
        if (a.injury === 'yes') add('rta67_3', 'Refused after being advised of an injury or death crash.');
        add('rta67_2', 'Evidential requirement refused.', { hl: priorRow(a, p3) });
        r.pow.push('rta71C', 'rta_dd_arrest', 'rta71B');
      }

      if (bac != null && !isNaN(bac)) {
        if (bac >= 0.08 && !drugPos) add('rta64', `BAC ${bac.toFixed(3)}.`);
        if (bac >= 0.05 && bac < 0.08 && !drugPos) add('rta64AA', `BAC ${bac.toFixed(3)}.`, { hl: pcol === 0 ? 'First offence' : null });
        if (drugPos && bac >= 0.08) add('rta64B_3', `Illicit drug and BAC ${bac.toFixed(3)}.`);
        else if (drugPos && bac >= 0.05) add('rta64B_1', `Illicit drug and BAC ${bac.toFixed(3)}.`);
        if (sp || sv) {
          const tag = sp ? 'Person' : 'Vehicle';
          if (bac >= 0.02) add(sp ? 'rta64A_1' : 'rta64A_4', `${tag} covered by s 64A; BAC ${bac.toFixed(3)}.`);
          if (bac > 0) add(sp ? 'rta64AAA_1' : 'rta64AAA_2', `${tag} covered by s 64A; any BAC.`);
          if (drugPos && bac >= 0.02) add('rta64C_4', 'Illicit drug and BAC 0.02 or above (s 64A person or vehicle).', { hl: pcol ? 'Second or subsequent' : 'First offence' });
          else if (drugPos && bac > 0) add('rta64C_1', 'Illicit drug and any BAC (s 64A person or vehicle).', { hl: pcol ? 'Second or subsequent' : 'First offence' });
        }
        if (bac >= 0.15) r.info.push('BAC 0.15 or above: deemed incapable of proper control for s 63 (s 63(5)).');
        if (bac >= 0.08) r.pow.push('rta71C', 'rta_dd_arrest');
        if (bac >= 0.02 || (bac > 0 && (sp || sv))) r.pow.push('rta71B');
      }

      if (a.dui === 'both') { add('rta63_2', 'Under the influence of alcohol and a drug.', { hl: priorRow(a, p3) }); r.pow.push('rta71C', 'rta_dd_arrest', 'rta71B'); }
      else if (a.dui === 'alc' || a.dui === 'drug') { add('rta63_1', a.dui === 'alc' ? 'Under the influence of alcohol.' : 'Under the influence of drugs.', { hl: priorRow(a, p3) }); r.pow.push('rta71C', 'rta_dd_arrest', 'rta71B'); }

      if (a.impair === 'imp') { add('rta64AB', 'Impaired by drugs.', { hl: ['First offence', 'Second offence', 'Third or subsequent'][pcol] }); r.pow.push('rta66A', 'rta_dd_arrest', 'rta71B'); }
      if (a.impair === 'refused') { add('rta67AA', 'Refused drug assessment or blood.', { hl: priorRow(a, p3) }); r.pow.push('rta66A', 'rta_dd_arrest'); }

      if (drugPos) {
        if (bac == null || bac < 0.05) add('rta64AC', 'Prescribed illicit drug present.', { hl: pcol ? 'Second or subsequent' : 'First offence' });
        r.pow.push('rta66C', 'rta66D', 'rta71BA', 'rta71B');
      }
      if (a.drug === 'refused') {
        if (bac != null && bac >= 0.15) add('rta67AD_6', 'Refused drug test with BAC 0.15 or above.', { hl: priorRow(a, p3) });
        else if (bac != null && bac >= 0.08) add('rta67AD_4', 'Refused drug test with BAC 0.08 or above.');
        else if (bac != null && bac >= 0.05) add('rta67AD_2', 'Refused drug test with BAC 0.05 or above.');
        else if (bac != null && bac > 0 && (sp || sv)) add('rta67AC', 'Refused drug test; s 64A person or vehicle with alcohol present.');
        add('rta67AB', 'Refused oral fluid, blood or to accompany (s 66D/66E).', { hl: pcol ? 'Second or subsequent' : 'First offence' });
        r.pow.push('rta66C', 'rta66D', 'rta71BA', 'rta_dd_arrest');
      }
      if ((a.drug && a.drug !== 'nd') || (a.impair && a.impair !== 'nd')) r.pow.push('rta66C');
      r.info.push('Charge the most appropriate offence: the Act provides alternative convictions (e.g. s 63(6), 64(4), 64AA(3), 64B(7)).');
      r.pow = [...new Set(r.pow)];
      if (!r.off.length) r.none = 'No drink or drug driving offence identified from these answers.';
      return r;
    }
  };

  /* ───────────── 4. DANGEROUS DRIVING & CRASHES ───────────── */
  const crash = {
    id: 'crash', title: 'Dangerous driving & crashes', sub: 'Careless, dangerous, reckless, hoon, crash duties, impound', sign: 'crash',
    questions: [
      { id: 'manner', defs: ["recklessManner"], q: 'Manner of driving', type: 'one', opts: [
        ['none', 'Nothing noted'], ['careless', 'Careless: without due care and attention'], ['dangerous', 'Dangerous to the public or any person'], ['reckless', 'Reckless: wilful, inherently dangerous']
      ] },
      { id: 'speed', defs: ["aboveLimit", "confZone"], q: 'Speed', type: 'many', opts: [
        ['155', '155 km/h or more'], ['45', '45 km/h or more over the limit'], ['30', '30 km/h or more over the limit (aggravation)'], ['90', '90 km/h or more over the limit (confiscation ground)']
      ] },
      { id: 'tyres', defs: ["impDrv", "confZone"], q: 'Wilful tyre smoke, excessive noise or burnout marks?', type: 'one', opts: [['no', 'No'], ['yes', 'Yes']] },
      { id: 'pursuit', defs: ["aggravation"], q: 'Police pursuit or failure to stop', type: 'many', opts: [
        ['failstop', 'Failed to stop when directed (RT(A)A s 39)'], ['escape', 'Driving to escape police pursuit']
      ] },
      { id: 'dui', q: 'Under the influence, incapable of proper control?', type: 'one', opts: [['no', 'No'], ['alc', 'Alcohol'], ['drug', 'Drugs'], ['both', 'Alcohol and drugs']] },
      { id: 'harm', defs: ["bh", "gbh"], q: 'Crash outcome', type: 'one', opts: [
        ['none', 'No crash'], ['prop', 'Property damage only'], ['bh', 'Bodily harm'], ['gbh', 'Grievous bodily harm'], ['death', 'Death']
      ] },
      { id: 'duties', q: 'Driver’s crash duties breached', type: 'many', show: (a) => a.harm && a.harm !== 'none', opts: [
        ['nostop', 'Did not stop and remain'],
        ['noassist', 'Did not ensure assistance for the injured'],
        ['nodetails', 'Did not give name and address when required'],
        ['noreport', 'Did not report to police forthwith']
      ] },
      { id: 'attended', q: 'Did police attend the scene and take the particulars?', type: 'one', show: (a) => (a.duties || []).includes('noreport'),
        opts: [['no', 'No'], ['yes', 'Yes (defence to failing to report)']] },
      { id: 'owner', q: 'Owner or person entrusted refused to help identify the driver, or gave false information?', type: 'one', show: (a) => ['bh', 'gbh', 'death'].includes(a.harm),
        opts: [['no', 'No'], ['yes', 'Yes']] },
      { id: 'aggr', defs: ["aggravation"], q: 'Other circumstances of aggravation (s 49AB)', type: 'many', opts: [
        ['noconsent', 'Driving without the owner’s consent'], ['unlic', 'Never licensed, or s 49(3) unlicensed'], ['class', 'Wrong licence class'], ['el', 'Extraordinary licence breach']
      ] },
      { id: 'prior', q: 'Prior conviction for the same offence?', type: 'one', opts: [['0', 'None known'], ['1', 'One'], ['2', 'Two or more']] },
      { id: 'priorImp', defs: ["prevOff", "impDrv"], q: 'Previous impounding offence (driving): convicted or charge pending?', type: 'one', show: (a) => a.manner === 'reckless' || a.tyres === 'yes' || (a.speed || []).some((s) => s === '155' || s === '45'),
        opts: [['no', 'No'], ['yes', 'Yes: impound 3 months']] }
    ],
    assess(a) {
      const r = { off: [], pow: ['rtaa39', 'rtaa32'], info: [] };
      const sp = a.speed || [], pu = a.pursuit || [], ag = a.aggr || [], du = a.duties || [];
      const escape = pu.includes('escape');
      const aggr = escape || sp.includes('30') || ag.length > 0;
      const harmed = ['bh', 'gbh', 'death'].includes(a.harm);
      const pcol = a.prior === '2' ? 2 : a.prior === '1' ? 1 : 0;
      const duiY = !!a.dui && a.dui !== 'no';
      const dangerousBase = a.manner === 'dangerous' || a.manner === 'reckless' || duiY;
      if (aggr) r.pow.push('rta49AB');

      if (a.harm === 'death' || a.harm === 'gbh') {
        if (dangerousBase) r.off.push({ id: 'rta59', why: (duiY ? 'Under the influence' : 'Dangerous manner') + (aggr ? ' with aggravation.' : '.') + ' Crime.' });
        else if (a.manner === 'careless') r.off.push({ id: 'rta59BA', why: 'Careless driving causing ' + (a.harm === 'death' ? 'death.' : 'GBH.') });
      } else if (a.harm === 'bh') {
        if (dangerousBase) r.off.push({ id: 'rta59A', why: (duiY || aggr) ? 'Under the influence or aggravated: crime (s 59A(3a)).' : 'Dangerous driving causing bodily harm.', hl: (duiY || aggr) ? 'Under influence or aggravated (crime)' : (pcol ? 'Second or subsequent' : 'First offence') });
        else if (a.manner === 'careless') r.off.push({ id: 'rta59BA', why: 'Careless driving causing bodily harm.' });
      }
      if (!harmed) {
        if (a.manner === 'dangerous') r.off.push({ id: 'rta61', why: escape ? 'Escaping pursuit: s 61(3)(b) penalty.' : 'Dangerous driving.', hl: escape ? 'Escaping pursuit (s 49AB(1)(c))' : (pcol ? 'Subsequent offence' : 'First offence') });
        if (a.manner === 'careless') r.off.push({ id: 'rta62', why: 'Careless driving.' });
      }
      const recklessHl = escape ? 'Escaping pursuit (crime)' : ['First offence', 'Second offence', 'Third or subsequent'][pcol];
      if (a.manner === 'reckless') r.off.push({ id: 'rta60', why: 'Wilful reckless manner.', hl: recklessHl });
      if (sp.includes('155') || sp.includes('45')) r.off.push({ id: 'rta60A', why: sp.includes('155') ? '155 km/h or more (s 60A(1)).' : '45 km/h or more over the limit (s 60A(2)).', hl: recklessHl });
      if (a.tyres === 'yes') r.off.push({ id: 'rta62A', why: 'Wilful tyre smoke or noise.' });
      if (a.manner === 'reckless' || sp.includes('155') || sp.includes('45') || a.tyres === 'yes') {
        r.pow.push('rta79');
        if (a.manner === 'reckless' || sp.includes('155') || sp.includes('45')) r.pow.push('rta60C');
        if (a.priorImp === 'yes') r.info.push('Previous offender: specify a 3-month impounding period (s 79(3A)).');
        if (sp.includes('90')) r.info.push('90 km/h or more over the limit is a ground for court confiscation (s 80A(2)(c)).');
      }
      if (pu.includes('failstop')) r.off.push({ id: 'rtaa44', why: escape ? 'Failed to stop while escaping pursuit.' : 'Failed to comply with a direction to stop.', hl: escape ? 'Failing to stop while escaping pursuit' : 'Penalty' });

      if (a.harm === 'prop') {
        if (du.includes('nostop')) r.off.push({ id: 'rta55_1', why: 'Did not stop after property damage.' });
        if (du.includes('nodetails')) r.off.push({ id: 'rta55_4', why: 'Did not give details after property damage.' });
        if (du.includes('noreport')) r.off.push({ id: 'rta56_4', why: a.attended === 'yes' ? 'Note: police attendance is a defence (s 56(5)(b)).' : 'Did not report property damage.', hl: pcol ? 'Subsequent offence' : 'First offence' });
      }
      if (harmed) {
        if (du.includes('nostop') || du.includes('noassist')) r.off.push({ id: 'rta54_3', why: 'Did not stop or ensure assistance. Crime.', hl: { death: 'Death', gbh: 'GBH', bh: 'Other bodily harm' }[a.harm] });
        if (du.includes('nodetails')) r.off.push({ id: 'rta54_6', why: 'Did not give details after an injury crash.' });
        if (du.includes('noreport')) r.off.push({ id: a.harm === 'bh' ? 'rta56_3' : 'rta56_2', why: a.attended === 'yes' ? 'Note: police attendance is a defence (s 56(5)(b)).' : 'Did not report the injury crash.' });
        r.pow.push('rta66_1a', 'rta57');
        if (a.owner === 'yes') r.off.push({ id: 'rta57', why: 'Owner did not help identify the driver.' });
        r.info.push('Requiring a breath or blood sample after an injury crash? Advise the belief and explain the consequences to engage s 67(3).');
      }
      const crime = r.off.some((o) => ['rta59', 'rta54_3', 'rta56_2'].includes(o.id)) || (r.off.some((o) => o.id === 'rta59A') && (duiY || aggr));
      if (crime || r.off.length) r.pow.push('cia128');
      if (harmed || crime) r.pow.push('cia39');
      if (duiY) r.info.push('Run the Drink & drug driving workflow for the alcohol or drug offences and testing powers.');
      if (ag.includes('unlic') || ag.includes('class') || ag.includes('el')) r.info.push('Run the Driver licence workflow for the licence offence itself.');
      r.pow = [...new Set(r.pow)];
      if (!r.off.length) r.none = 'No driving or crash offence identified from these answers.';
      return r;
    }
  };

  /* ───────────── 5. ROAD TRAFFIC CODE ───────────── */
  const code = {
    id: 'code', title: 'Road Traffic Code', sub: 'Mobile phones, seatbelts, e-rideables, infringement notices', sign: 'code',
    questions: [
      { id: 'topic', q: 'What are you dealing with?', type: 'many', opts: [
        ['phone', 'Mobile phone or screen'], ['belt', 'Seatbelts and child restraints'], ['erd', 'Electric rideable device (e-scooter, e-skateboard)'], ['tin', 'Issuing an infringement notice']
      ] },
      { id: 'moving', q: 'Was the vehicle moving, or stationary but not parked?', type: 'one', show: (a) => has(a.topic, 'phone'),
        opts: [['yes', 'Yes'], ['parked', 'No: parked']] },
      { id: 'phoneHow', defs: ['phoneTerms', 'restrictedArea', 'driversAid'], q: 'How was the phone being used?', type: 'one', show: (a) => has(a.topic, 'phone') && a.moving === 'yes',
        opts: [
          ['held', 'Held, or resting on the driver’s body', 'not in a pocket or worn pouch'],
          ['touch', 'Not held, but the driver pressed or manipulated the phone', 'outside a mounted audio call'],
          ['mountAudio', 'Audio call with the phone in a mounting fixed to the vehicle', 'r 265(2)(a)(i)'],
          ['freeAudio', 'Audio call, phone not mounted, not held and not touched', 'r 265(2)(a)(ii)'],
          ['aid', 'Display used as a driver’s aid under r 264, not touched', 'r 265(2)(b)'],
          ['ondemand', 'On-demand vehicle booking, phone mounted, outside a restricted area, safe', 'r 265(2)(c)'],
          ['none', 'No phone use']
        ] },
      { id: 'phoneUse', q: 'What was the phone used for?', type: 'one', show: (a) => has(a.topic, 'phone') && a.moving === 'yes' && (a.phoneHow === 'held' || a.phoneHow === 'touch'),
        opts: [['audio', 'Audio call only'], ['other', 'Text, email, video call or message, photo, video, or any other non-audio use', 'r 265(2A)']] },
      { id: 'vdu', defs: ['driversAid'], q: 'Was a screen (TV or display unit) image visible to the driver, or likely to distract another driver?', type: 'one', show: (a) => has(a.topic, 'phone') && a.moving === 'yes',
        opts: [['no', 'No'], ['exempt', 'Yes, but an exception in r 264(2) applies', 'integrated or mounted driver’s aid, bus sign, taxi work information, police or emergency unit'], ['yes', 'Yes: no exception']] },
      { id: 'vtype', defs: ['ptv'], q: 'Vehicle type', type: 'one', show: (a) => has(a.topic, 'belt'),
        opts: [['mv', 'Motor vehicle (not a motor cycle)'], ['ptv', 'Passenger transport vehicle (taxi, bus or other passenger service)'], ['mc', 'Motor cycle']] },
      { id: 'driverBelt', defs: ['seatbeltExempt'], q: 'Was the driver wearing a seatbelt, properly adjusted and securely fastened?', type: 'one', show: (a) => has(a.topic, 'belt'),
        opts: [['yes', 'Yes'], ['no', 'No'], ['exempt', 'No, but reversing, or exempt under r 235'], ['nobelt', 'Driver’s seat not fitted (and not required to be fitted) with a seatbelt']] },
      { id: 'unr', defs: ['unrestrained', 'childRestraint'], q: 'How many passengers were unrestrained?', help: 'Count passengers 16 or older not wearing a belt, and passengers under 16 not restrained as r 234 requires (including a child under 7 in the front row contrary to r 234(5)–(6)).', type: 'num', step: 1, min: 0, max: 20, show: (a) => has(a.topic, 'belt') && a.vtype && a.vtype !== 'mc' },
      { id: 'adultUnr', q: 'Of those, how many are 16 or older?', type: 'num', step: 1, min: 0, max: 20, show: (a) => has(a.topic, 'belt') && a.vtype && a.vtype !== 'mc' && Number(a.unr) > 0 },
      { id: 'erdOk', defs: ['erd', 'motorisedScooter'], q: 'Is it an electric rideable device under r 3A?', help: 'Single-person scooter, skateboard or similar with an electric motor and an effective stopping system; not capable of over 25 km/h on the motor alone; no more than 1250 mm long, 700 mm wide, 1350 mm high and 25 kg unladen (unless approved). Not a motorised scooter, a vehicle with pedals, a motorised wheelchair, an electric personal transporter or a wheeled toy.', type: 'one', show: (a) => has(a.topic, 'erd'),
        opts: [['yes', 'Yes'], ['no', 'No: exceeds a r 3A limit, or is excluded']] },
      { id: 'erdWhere', q: 'Where was it ridden?', type: 'one', show: (a) => has(a.topic, 'erd') && a.erdOk === 'yes',
        opts: [['foot', 'Footpath (not a bicycle or shared path)'], ['path', 'Bicycle path or shared path'], ['cw50', 'Carriageway, speed limit 50 km/h or less'], ['cw70', 'Carriageway, limit over 50 and up to 70 km/h'], ['cw70p', 'Carriageway, limit over 70 km/h']] },
      { id: 'erdCross', q: 'Was the rider only crossing the carriageway by the shortest safe route, or avoiding an obstruction?', type: 'one', show: (a) => has(a.topic, 'erd') && a.erdOk === 'yes' && (a.erdWhere === 'cw70' || a.erdWhere === 'cw70p'),
        opts: [['no', 'No'], ['yes', 'Yes', 'r 210B(3)–(4)']] },
      { id: 'erdSpeed', q: 'Speed over the limit for that place?', help: 'Footpath: 10 km/h. Carriageway, bicycle path or shared path: 25 km/h (r 15).', type: 'one', show: (a) => has(a.topic, 'erd') && a.erdOk === 'yes' && !!a.erdWhere,
        opts: [['no', 'No'], ['yes', 'Yes']] },
      { id: 'erdIssues', q: 'Any of these?', type: 'many', show: (a) => has(a.topic, 'erd') && a.erdOk === 'yes',
        opts: [
          ['u16', 'Rider under 16 with the motor engaged'],
          ['helmet', 'No helmet securely fastened', 'no religious headdress or CEO medical exemption'],
          ['pass', 'Carrying a passenger or animal'],
          ['control', 'Under the influence (incapable of proper control), reckless, or without due care']
        ] },
      { id: 'holiday', defs: ['holiday'], q: 'Holiday period?', type: 'one', show: (a) => has(a.topic, 'phone') || has(a.topic, 'belt'),
        opts: [['no', 'No'], ['yes', 'Yes']] }
    ],
    assess(a) {
      const r = { off: [], pow: [], info: [], pol: [] };
      const hol = a.holiday === 'yes';
      if (!a.topic || !a.topic.length) { r.none = 'Choose what you are dealing with.'; return r; }

      if (has(a.topic, 'phone')) {
        if (a.moving === 'parked') r.info.push('Parked: r 265(2) and r 264(1) apply only while the vehicle is moving, or stationary but not parked.');
        if (a.moving === 'yes') {
          if (a.phoneHow === 'held' || a.phoneHow === 'touch') {
            if (a.phoneUse === 'other') r.off.push({ id: 'rtc265_2A', why: 'Non-audio use: r 265(2A) points and modified penalty.', hol });
            else if (a.phoneUse === 'audio') r.off.push({ id: 'rtc265', why: a.phoneHow === 'held' ? 'Phone held during an audio call.' : 'Phone pressed or manipulated during an audio call, not mounted.', hol });
          }
          const ex = { mountAudio: 'r 265(2)(a)(i)', freeAudio: 'r 265(2)(a)(ii)', aid: 'r 265(2)(b)', ondemand: 'r 265(2)(c)' }[a.phoneHow];
          if (ex) r.info.push(`Exception ${ex} applies: no offence under r 265(2) for this use.`);
          if (a.vdu === 'yes') r.off.push({ id: 'rtc264', why: 'Screen image visible to the driver, or likely to distract another driver.' });
          if (a.vdu === 'exempt') r.info.push('r 264(2) exception applies to the screen.');
        }
      }

      if (has(a.topic, 'belt') && a.vtype) {
        const n = Math.max(0, Math.floor(Number(a.unr) || 0));
        const adults = Math.min(n, Math.max(0, Math.floor(Number(a.adultUnr) || 0)));
        const kids = n - adults;
        const driverNot = a.driverBelt === 'no';
        if (a.vtype === 'mc') {
          r.info.push('r 232A(1) does not apply to the driver of a motor cycle.');
          if (driverNot) r.off.push({ id: 'rtc232', why: 'Driver not wearing a seatbelt in a seating position fitted with one.', hol });
        } else {
          const count = a.vtype === 'ptv' ? kids : n;
          const label = count >= 4 ? '4 or more' : String(count);
          if (a.vtype === 'ptv' && adults > 0) r.info.push(`${adults} unrestrained passenger${adults > 1 ? 's' : ''} aged 16 or older left out of the driver’s count: the driver has a defence for a passenger aged 16 or older in a passenger transport vehicle (r 232A(2)).`);
          if (driverNot && count === 0) r.off.push({ id: 'rtc232', why: 'Driver not wearing a seatbelt; no unrestrained passengers counted.', hol });
          if (driverNot && count > 0) r.off.push({ id: 'rtc232_232A', why: `Driver not wearing a seatbelt, ${label} unrestrained passenger${count > 1 ? 's' : ''} counted.`, mp: [12, 14, 16, 18][Math.min(count, 4) - 1], hol });
          if (!driverNot && count > 0) r.off.push({ id: 'rtc232A', why: `${label} unrestrained passenger${count > 1 ? 's' : ''} counted; driver wearing a seatbelt or not required to.`, mp: [11, 12, 14, 16][Math.min(count, 4) - 1], hol });
          if (adults > 0) r.off.push({ id: 'rtc233', why: `${adults} passenger${adults > 1 ? 's' : ''} aged 16 or older not restrained: each passenger commits this offence.` });
          if (kids > 0) r.info.push('Passengers under 16 commit no offence: the driver is responsible (r 232A(1), r 234(1)).');
        }
        if (a.driverBelt === 'exempt') r.info.push('Driver reversing (r 232(2)(a)) or exempt under r 235: no driver seatbelt offence.');
        if (a.driverBelt === 'nobelt') r.info.push('r 232 applies only where the driver’s seating position is fitted, or required by a written law to be fitted, with a seatbelt (r 232(1)).');
      }

      if (has(a.topic, 'erd')) {
        if (a.erdOk === 'no') { r.pol.push('erdNot'); r.info.push('The device rules in rr 15, 210B, 212(5), 223B, 228(2) and 229 apply to electric rideable devices as defined in r 3A.'); }
        if (a.erdOk === 'yes') {
          if ((a.erdWhere === 'cw70' || a.erdWhere === 'cw70p') && a.erdCross === 'no') r.off.push({ id: 'rtc210B', why: a.erdWhere === 'cw70p' ? 'Speed limit over 70 km/h.' : 'Speed limit over 50 km/h, up to 70 km/h.', mp: a.erdWhere === 'cw70p' ? 10 : 2 });
          if (a.erdCross === 'yes') r.info.push('Crossing by the shortest safe route, or avoiding an obstruction: r 210B(1) does not apply (r 210B(3)–(4)).');
          if (a.erdSpeed === 'yes') r.off.push(a.erdWhere === 'foot' ? { id: 'rtc15_3', why: 'Over 10 km/h on a footpath.' } : { id: 'rtc15_2', why: 'Over 25 km/h on a carriageway, bicycle path or shared path.' });
          const iss = a.erdIssues || [];
          if (iss.includes('u16')) r.off.push({ id: 'rtc228', why: 'Rider under 16, motor engaged.' });
          if (iss.includes('helmet')) r.off.push({ id: 'rtc223B', why: 'No helmet.' });
          if (iss.includes('pass')) r.off.push({ id: 'rtc212', why: 'Passenger or animal carried.' });
          if (iss.includes('control')) r.off.push({ id: 'rtc229', why: 'Under the influence, reckless or careless.' });
          if (r.off.some((o) => /^rtc(210B|15_|228|223B|212|229)/.test(o.id))) r.info.push('Offences committed on an electric rideable device are not demerit point offences (RT(AD)R r 65(4)).');
        }
      }

      if (has(a.topic, 'tin') || r.off.length) r.pol.push('tin');
      r.pol = [...new Set(r.pol)];
      if (!r.off.length) r.none = 'No Road Traffic Code offence identified from these answers.';
      return r;
    }
  };

  window.WORKFLOWS = [licence, vehicle, drink, crash, code];
})();
