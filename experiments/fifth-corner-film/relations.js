(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.FifthCornerRelations = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  function meshRates(teeth, driver) {
    if (!Array.isArray(teeth) || teeth.length === 0 || teeth.some(function (z) { return !Number.isInteger(z) || z <= 0; })) {
      throw new Error('Positive integer tooth counts required');
    }
    var rates = [driver === undefined ? 1 : driver];
    for (var i = 1; i < teeth.length; i++) {
      rates.push(-rates[i - 1] * teeth[i - 1] / teeth[i]);
    }
    return rates;
  }

  function aTo(periods) {
    var sigma = periods.sigma === undefined ? 1 : periods.sigma;
    if (sigma !== 1 && sigma !== -1) throw new Error('sigma must be +1 or -1');
    return sigma * periods.orbit / periods.spin;
  }

  function solarRelation(periods) {
    var A = aTo(periods);
    var solarCyclesPerOrbit = Math.abs(1 - A);
    return {
      A: A,
      solarCyclesPerOrbit: solarCyclesPerOrbit,
      solarPeriodOverOrbit: 1 / solarCyclesPerOrbit,
      solarPeriodOverSpin: Math.abs(A) / solarCyclesPerOrbit
    };
  }

  function phaseRates(A) {
    return {
      orbit: 1,
      spin: A,
      solar: 1 - A,
      declared12: 12 * (1 - A),
      declared60: 60 * 12 * (1 - A)
    };
  }

  function phaseTurns(rate, orbitTurns, offset) {
    return ((rate * orbitTurns + (offset || 0)) % 1 + 1) % 1;
  }

  function perihelionOrbitalRateFactor(eccentricity) {
    return (1 + eccentricity) ** 2 / (1 - eccentricity ** 2) ** 1.5;
  }

  function metonic(options) {
    var years = options.years || 19;
    var baseMonths = options.baseMonths || 12;
    var totalMonths = options.totalMonths || 235;
    var intercalaryYears = options.intercalaryYears || [2, 5, 8, 11, 14, 17, 19];
    var schedule = [];
    for (var year = 1; year <= years; year++) {
      for (var month = 1; month <= baseMonths; month++) {
        schedule.push({ year: year, month: month, intercalary: false });
      }
      if (intercalaryYears.includes(year)) schedule.push({ year: year, month: baseMonths + 1, intercalary: true });
    }
    var ratio = options.solarYear / options.lunarMonth;
    var inserted = totalMonths - years * baseMonths;
    return {
      lunarCyclesPerYear: ratio,
      intercalaryMonths: inserted,
      residualMonths: years * ratio - totalMonths,
      residualRelative: (years * ratio - totalMonths) / totalMonths,
      residualEarthDays: (years * ratio - totalMonths) * options.lunarMonth,
      intercalaryYears: intercalaryYears.slice(),
      schedule: schedule
    };
  }

  var planetPeriods = [
    { name: 'Mercury', orbit: 87.9691, spin: 58.6462, sigma: 1 },
    { name: 'Venus', orbit: 224.701, spin: 243.025, sigma: -1 },
    { name: 'Earth', orbit: 365.256363, spin: 0.997269663, sigma: 1 },
    { name: 'Jupiter', orbit: 4333, spin: 9.9 / 24, sigma: 1 }
  ];

  return {
    meshRates: meshRates,
    aTo: aTo,
    solarRelation: solarRelation,
    phaseRates: phaseRates,
    phaseTurns: phaseTurns,
    perihelionOrbitalRateFactor: perihelionOrbitalRateFactor,
    metonic: metonic,
    planetPeriods: planetPeriods
  };
});
