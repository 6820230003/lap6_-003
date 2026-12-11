const scene = document.querySelector('a-scene');
const catTarget = document.querySelector('#cat-target');
const itemTarget = document.querySelector('#item-target');
const sleepTarget = document.querySelector('#sleep-target');
const catMotion = document.querySelector('#cat-motion');
const catMesh = document.querySelector('#cat-mesh');
const powerRing = document.querySelector('#power-ring');
const catStatus = document.querySelector('#cat-status');
const itemStatus = document.querySelector('#item-status');
const sleepStatus = document.querySelector('#sleep-status');
const message = document.querySelector('#message');

const demoMode = new URLSearchParams(location.search).has('demo');
const state = { catSeen: false, itemSeen: false, sleepSeen: false };
let powered = false;
let sleeping = false;

function shouldSleepCat() {
  return Boolean(state.sleepSeen);
}

function shouldPowerCat() {
  return state.catSeen && state.itemSeen && !state.sleepSeen;
}

function render() {
  const nextSleeping = shouldSleepCat();
  const nextPowered = demoMode
    ? state.catSeen && state.itemSeen && !state.sleepSeen
    : shouldPowerCat();

  catStatus.textContent = state.catSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  itemStatus.textContent = state.itemSeen ? 'พบแล้ว' : 'ยังไม่พบ';
  sleepStatus.textContent = state.sleepSeen ? 'พบแล้ว' : 'ยังไม่พบ';

  if (nextSleeping !== sleeping || nextPowered !== powered) {
    sleeping = nextSleeping;
    powered = nextPowered;

    powerRing.setAttribute('visible', powered && !sleeping);
    message.classList.toggle('powered', powered && !sleeping);
    message.classList.toggle('sleeping', sleeping);

    if (sleeping) {
      catMotion.removeAttribute('animation__power');
      catMotion.setAttribute('position', '0 0 0');
      catMesh.setAttribute('position', '0 -0.35 0.08');
      catMesh.setAttribute('rotation', '-75 0 0');
      catMesh.setAttribute('animation-mixer', 'clip: sleep; loop: repeat');
    } else {
      catMesh.setAttribute('position', '0 -0.3 0');
      catMesh.setAttribute('rotation', '0 0 0');
      catMesh.setAttribute('animation-mixer', 'clip: idle; loop: repeat');

      if (powered) {
        catMotion.setAttribute('animation__power', {
          property: 'position', from: '0 0 0', to: '0 0.12 0',
          dur: 420, dir: 'alternate', loop: true, easing: 'easeInOutSine'
        });
      } else {
        catMotion.removeAttribute('animation__power');
        catMotion.setAttribute('position', '0 0 0');
      }
    }
  }

  if (sleeping) {
    message.textContent = 'พบการ์ดที่ 3 · แมวกำลังนอนหลับ zzz…';
  } else if (powered) {
    message.textContent = 'แมวได้พลังปลาแล้ว!';
  } else if (state.catSeen && state.itemSeen) {
    message.textContent = 'พบทั้งสองใบแล้ว · เติม TODO ให้แมวตอบสนอง';
  } else if (state.catSeen) {
    message.textContent = 'แมวรอไอเท็ม · ขยับการ์ดไอเท็มเข้ากล้อง';
  } else if (state.itemSeen) {
    message.textContent = 'พบไอเท็ม · ขยับการ์ดแมวเข้ากล้อง';
  } else if (state.sleepSeen) {
    message.textContent = 'พบการ์ดที่ 3 แล้ว · รอการ์ดแมวเข้ากล้อง';
  } else {
    message.textContent = 'ส่องการ์ดแมว การ์ดไอเท็ม หรือการ์ดที่ 3';
  }
}

function watchTarget(target, key) {
  if (!target) return;
  target.addEventListener('targetFound', () => {
    state[key] = true;
    render();
  });
  target.addEventListener('targetLost', () => {
    state[key] = false;
    render();
  });
}

watchTarget(catTarget, 'catSeen');
watchTarget(itemTarget, 'itemSeen');
watchTarget(sleepTarget, 'sleepSeen');

scene.addEventListener('arReady', render);
scene.addEventListener('arError', () => {
  message.textContent = 'เปิด AR ไม่ได้ · ตรวจสิทธิ์กล้องและพาธไฟล์ .mind';
});
if (!window.isSecureContext) {
  message.textContent = 'เปิดผ่านลิงก์ HTTPS ของ GitHub Pages เพื่อใช้กล้อง';
}