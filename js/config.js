'use strict';
(function (GFE) {
  // Tunables for the one-night core loop. Deferred features stay off;
  // js/systems.js is where rum meter, bass drops, golden eggs,
  // special customers, and the GO FULL EGG frenzy meter plug in later.
  GFE.config = {
    NIGHT_SECONDS: 150,
    BEAT_SEC: 0.5,
    FIRST_EGG_BEAT: 4,
    EGG_EVERY_BEATS: 8,
    MAX_GUESTS: 2,
    GUEST_PATIENCE: 20,
    GUEST_FIRST_SPAWN: 1.4,
    GUEST_SPAWN_GAP: 6.5,
    CATCH_RADIUS: 0.06,
    STATION_RADIUS: 0.065,
    SERVE_RADIUS: 0.08,
    GRAB_RADIUS: 0.085,
    PLAYER_MIN_X: 0.06,
    PLAYER_MAX_X: 0.96,
    PLAYER_MAX_SPEED: 0.46,
    PLAYER_ACCEL: 9,
    CHICKEN_RETURN_SEC: 11,
    CHICKEN_FLY_SEC: 0.85,

    milkX: 0.24,
    rumX: 0.52,
    guestX: [0.78, 0.91],
    perchX: [0.12, 0.5],

    dancer: [
      { base: 0.39, amp: 0.03, freq: 0.8, phase: 0.3, look: 0 },
      { base: 0.655, amp: 0.026, freq: 1.05, phase: 2.2, look: 1 }
    ],

    wobble: {
      sprintGain: 20,
      sprintAt: 0.42,
      coastDecay: 24,
      reverseSpike: 14,
      reverseMinSpeed: 0.18,
      bumpSpike: 16,
      bumpMinSpeed: 0.35,
      bumpCooldown: 1.05,
      bumpRadius: 0.034
    },

    features: {
      rumMeter: false,
      bassDrops: false,
      goldenEggs: false,
      specialCustomers: false,
      frenzyMeter: false
    }
  };
})(window.GFE = window.GFE || {});
