import { writeFileSync } from "node:fs";

// Rive v7 type and property keys from rive-runtime/include/generated.
const type = {
  artboard: 1, shape: 3, straightVertex: 5, cubicVertex: 6, path: 16,
  color: 18, backboard: 23, stroke: 24, keyedObject: 25, keyedProperty: 26,
  keyframe: 30, animation: 31,
};
const prop = {
  name: 4, parent: 5, width: 7, height: 8, x: 13, y: 14, rotation: 15,
  scaleX: 16, scaleY: 17, opacity: 18, vertexX: 24, vertexY: 25, closed: 32,
  color: 37, thickness: 47, cap: 48, join: 49, objectId: 51, property: 53,
  animationName: 55, fps: 56, duration: 57, frame: 67, interpolation: 68,
  value: 70, inRotation: 84, inDistance: 85, outRotation: 86, outDistance: 87,
};

function uint(value) {
  const bytes = [];
  do {
    const byte = value & 127;
    value >>>= 7;
    bytes.push(byte | (value ? 128 : 0));
  } while (value);
  return Buffer.from(bytes);
}

function float(value) {
  const bytes = Buffer.alloc(4);
  bytes.writeFloatLE(value);
  return bytes;
}

function string(value) {
  const bytes = Buffer.from(value);
  return Buffer.concat([uint(bytes.length), bytes]);
}

const objects = [Buffer.from("RIVE"), uint(7), uint(0), uint(0), uint(0)];
function object(kind, fields = []) {
  objects.push(uint(kind));
  for (const [key, value] of fields) objects.push(uint(key), value);
  objects.push(uint(0));
}

// Artboard component IDs are their order in the file, starting at zero.
let componentId = 0;
function component(kind, parent, fields = []) {
  object(kind, [[prop.parent, uint(parent)], ...fields]);
  return ++componentId;
}

function stroke(parent, { thickness = 4.5, join = 1 } = {}) {
  const paint = component(type.stroke, parent, [
    [prop.thickness, float(thickness)], [prop.cap, uint(1)], [prop.join, uint(join)],
  ]);
  component(type.color, paint, [[prop.color, Buffer.from([255, 255, 255, 255])]]);
}

function circleVertex(cx, cy, radius, angle) {
  const handle = (4 / 3) * Math.tan(Math.PI / 12) * radius;
  return [
    cx + radius * Math.cos(angle), cy + radius * Math.sin(angle),
    angle + Math.PI / 2, handle, angle - Math.PI / 2, handle,
  ];
}

const vertexProperties = [
  prop.vertexX, prop.vertexY, prop.inRotation, prop.inDistance, prop.outRotation, prop.outDistance,
];
const sun = Array.from({ length: 6 }, (_, index) =>
  circleVertex(32, 32, 13, (-75 - index * 60) * Math.PI / 180));
const moon = Array.from({ length: 5 }, (_, index) =>
  circleVertex(29, 32, 19, (-75 - index * 60) * Math.PI / 180));

// The outer arc turns inward at the tips to form the concave crescent.
moon[0][0] += 5;
moon[0][1] -= 0.75;
moon[0].splice(2, 2, 2.98, 11);
moon[4][0] += 5.5;
moon[4][1] += 0.75;
moon[4].splice(4, 2, 2.82, 11);
moon.push([26.5, 33, -5.3, 5.5, -8.45, 6.3]);
// Center the bounds of the crescent in the 64 × 64 artboard.
for (let index = 0; index < moon.length; index++) {
  const vertex = moon[index];
  vertex[0] += 3;
  vertex[1] += 0.25;
  for (const rotation of [2, 4]) {
    const delta = sun[index][rotation] - vertex[rotation];
    vertex[rotation] += Math.round(delta / (2 * Math.PI)) * 2 * Math.PI;
  }
}

object(type.backboard);
object(type.artboard, [[prop.width, float(64)], [prop.height, float(64)], [prop.name, string("Theme")]]);
const outline = component(type.shape, 0);
const outlinePath = component(type.path, outline, [[prop.closed, uint(1)]]);
const outlineVertices = sun.map(vertex => component(type.cubicVertex, outlinePath,
  vertex.map((value, index) => [vertexProperties[index], float(value)])));
stroke(outline, { thickness: 4, join: 0 });

const rays = component(type.shape, 0, [[prop.x, float(32)], [prop.y, float(32)]]);
for (let index = 0; index < 8; index++) {
  const angle = index * Math.PI / 4;
  const ray = component(type.path, rays);
  for (const length of [22, 27]) {
    component(type.straightVertex, ray, [
      [prop.vertexX, float(Math.cos(angle) * length)],
      [prop.vertexY, float(Math.sin(angle) * length)],
    ]);
  }
}
stroke(rays);

function track(property, from, to, end = 60) {
  object(type.keyedProperty, [[prop.property, uint(property)]]);
  for (const [frame, value] of [[0, from], [end, to]]) {
    object(type.keyframe, [
      [prop.frame, uint(frame)], [prop.interpolation, uint(1)], [prop.value, float(value)],
    ]);
  }
}

object(type.animation, [[prop.animationName, string("Morph")], [prop.fps, uint(60)], [prop.duration, uint(60)]]);
outlineVertices.forEach((id, index) => {
  object(type.keyedObject, [[prop.objectId, uint(id)]]);
  vertexProperties.forEach((property, axis) => track(property, sun[index][axis], moon[index][axis]));
});
object(type.keyedObject, [[prop.objectId, uint(rays)]]);
track(prop.opacity, 1, 0, 40);
track(prop.scaleX, 1, 0.62, 40);
track(prop.scaleY, 1, 0.62, 40);
track(prop.rotation, 0, 0.46, 40);

writeFileSync(new URL("./theme-toggle.riv", import.meta.url), Buffer.concat(objects));
