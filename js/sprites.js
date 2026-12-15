'use strict';
(function (GFE) {
  var names = ['host_idle', 'host_walk', 'host_cheer', 'host_nochicken', 'chicken_fly'];
  var sprites = {};
  names.forEach(function (name) {
    var img = new Image();
    img.src = 'assets/sprites/' + name + '.png';
    sprites[name] = img;
  });
  GFE.sprites = sprites;

  // Idle sprite height in the sheet is the scale reference for every pose.
  GFE.drawSpriteFeet = function (ctx, name, x, feetY, idleScreenH, flip) {
    var img = sprites[name];
    var idle = sprites.host_idle;
    if (!img || !idle || !img.complete || !idle.complete || !idle.naturalHeight || !img.naturalWidth) return false;
    var scale = idleScreenH / idle.naturalHeight;
    var dw = img.naturalWidth * scale;
    var dh = img.naturalHeight * scale;
    ctx.save();
    ctx.translate(x, feetY);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(img, -dw / 2, -dh, dw, dh);
    ctx.restore();
    return true;
  };
})(window.GFE = window.GFE || {});
