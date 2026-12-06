/* Static reference content. Rego check links are each jurisdiction's official free service. */
(function () {
  window.REGO = [
    { s: 'WA', name: 'Western Australia', url: 'https://www.wa.gov.au/service/transport/road-transport/check-your-vehicle-licence-rego-expiry-date', shows: 'Vehicle licence status and expiry from the plate number.' },
    { s: 'NSW', name: 'New South Wales', url: 'https://www.service.nsw.gov.au/transaction/check-vehicle-registration', shows: 'Expiry, suspended or cancelled, restrictions. NSW-registered vehicles only.' },
    { s: 'VIC', name: 'Victoria', url: 'https://service.vic.gov.au/find-services/transport-and-driving/registration/check-registration/vehicle', shows: 'Status (current, expired, suspended, cancelled) and expiry. Plate, VIN or chassis.' },
    { s: 'QLD', name: 'Queensland', url: 'https://www.service.transport.qld.gov.au/checkrego/public/Welcome.xhtml', shows: 'Status and expiry, make and model. Plate or VIN. Cancelled regos not shown.' },
    { s: 'SA', name: 'South Australia', url: 'https://account.ezyreg.sa.gov.au/account/check-registration.htm', shows: 'Expiry date and vehicle details from the plate number.' },
    { s: 'TAS', name: 'Tasmania', url: 'https://www.service.tas.gov.au/services/transport/vehicle-registration/check-a-vehicle-registration', shows: 'Registration status and expiry from the plate number.' },
    { s: 'ACT', name: 'Australian Capital Territory', url: 'https://rego.act.gov.au/regosoawicket/public/reg/FindRegistrationPage', shows: 'Registration status from the plate number.' },
    { s: 'NT', name: 'Northern Territory', url: 'https://nt.gov.au/driving/registration/rego-check', shows: 'Registration status from the plate number. NT plates only.' }
  ];
  window.REGO_EXTRA = [
    { name: 'PPSR car search', url: 'https://www.ppsr.gov.au', shows: 'Search by VIN or chassis (small fee). Can show stolen or written-off status from NEVDIS.' },
    { name: 'NHVR Rego Checker', url: 'https://www.nhvr.gov.au/registration', shows: 'Heavy vehicle registrations (NHVR app).' }
  ];

  window.CLASSES = [
    { c: 'R', d: 'A motor cycle or a motor carrier.', also: 'Nil', pre: 'Restricted motor cycle licence for 2 years (r 21(4) exceptions).' },
    { c: 'C', d: 'Motor vehicle (not a motor cycle or motor carrier), GVM 4.5 t or less, seating not more than 12 adults including the driver.', also: 'A moped.', pre: 'Nil' },
    { c: 'LR', d: 'Not a motor cycle or motor carrier, and either GVM 4.5 t or less seating more than 12 adults, or GVM over 4.5 t up to 8 t.', also: 'Class C, or a moped.', pre: 'Car licence for one year.' },
    { c: 'MR', d: 'Not a motor cycle or motor carrier; 2 axles and GVM over 8 t.', also: 'Classes LR, C, or a moped.', pre: 'Car licence for one year.' },
    { c: 'HR', d: 'Not a motor cycle or motor carrier; at least 3 axles and GVM over 8 t.', also: 'Classes MR, LR, C, or a moped.', pre: 'Non-provisional car licence for 2 years.' },
    { c: 'HC', d: 'A motor vehicle attached to a semi-trailer, or to a trailer with GVM over 9 t.', also: 'Classes HR, MR, LR, C, or a moped.', pre: 'Non-provisional car licence 3 years, and non-provisional MR or HR licence one year.' },
    { c: 'MC', d: 'Any other motor vehicle.', also: 'Classes HC, HR, MR, LR, C, or a moped.', pre: 'HR or HC licence for one year.' }
  ];
  window.CONDS = [
    ['A', 'Only a vehicle with automatic transmission.'],
    ['B', 'Only a vehicle with automatic or synchromesh transmission.'],
    ['E', 'Class R only on a learner approved motor cycle or a moped.'],
    ['I', 'Only if an approved alcohol interlock is installed and operating.'],
    ['N', 'Class R only on a moped.'],
    ['S', 'Must wear corrective eye lenses while driving.'],
    ['Z', 'Authorisation does not apply at a BAC of 0.02 or above.']
  ];
  window.TOW = [
    ['C or LR', 'One trailer, and only while the trailer’s mass requirements under RT(V)A are complied with.'],
    ['MR', 'One trailer with GVM 9 t or less.'],
    ['HR', 'One trailer with GVM 9 t or less.'],
    ['HC', 'One further trailer (GVM 9 t or less, unladen converter dolly, or unladen low loader dolly) in addition to the semi-trailer or trailer making it HC.']
  ];
})();
