'use strict';
(function (GFE) {
  // Empty hooks for the features deferred past the first playable prototype.
  // Turn a flag on in GFE.config.features and fill the matching methods.
  // The core loop calls these sites and ignores them while the flags are off.
  GFE.systems = {
    rumMeter: {
      update: function () {},
      speedMul: function () { return 1; }
    },
    bassDrops: {
      onBeat: function () {}
    },
    goldenEggs: {
      decorate: function () {}
    },
    specialCustomers: {
      decorateGuest: function () {},
      satisfied: function (guest, phase) { return phase === 'ready'; }
    },
    frenzy: {
      update: function () {},
      onServe: function () {},
      eggIntervalMul: function () { return 1; }
    }
  };
})(window.GFE = window.GFE || {});
