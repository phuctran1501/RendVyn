import {
  HOME_CART_FLY,
  HOME_CART_LINK_SELECTOR,
} from '@/constants/home-product';

/** Chọn icon giỏ đang hiện: dưới md ưu tiên mục bottom nav (nằm cuối), còn lại là header. */
function findCartTarget(): HTMLElement | null {
  const visible = Array.from(
    document.querySelectorAll<HTMLElement>(HOME_CART_LINK_SELECTOR),
  ).filter((el) => {
    const rect = el.getBoundingClientRect();
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom > 0 &&
      rect.top < window.innerHeight
    );
  });
  if (visible.length === 0) return null;
  const narrow = window.matchMedia('(max-width: 767px)').matches;
  return narrow ? visible[visible.length - 1] : visible[0];
}

function bounce(target: HTMLElement) {
  target.animate(
    [
      { transform: 'translateY(0) scale(1)' },
      { transform: 'translateY(-8px) scale(1.12)' },
      { transform: 'translateY(0) scale(1)' },
    ],
    { duration: HOME_CART_FLY.bounceMs, easing: 'ease-out' },
  );
}

/** Bản sao ảnh bay theo đường cong vào icon giỏ rồi giỏ nảy lên. Không thấy icon giỏ thì bỏ qua. */
export function flyToCart(source: HTMLImageElement | null) {
  const target = findCartTarget();
  if (!source || !target || !source.currentSrc) return;

  const from = source.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const dist = Math.hypot(dx, dy);
  // Điểm điều khiển đẩy lên phía trên đường thẳng để đường bay vồng.
  const cx = dx * 0.5;
  const cy = dy * 0.5 - dist * HOME_CART_FLY.arc;

  const clone = document.createElement('img');
  clone.src = source.currentSrc;
  clone.alt = '';
  clone.setAttribute('aria-hidden', 'true');
  Object.assign(clone.style, {
    position: 'fixed',
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    objectFit: 'contain',
    pointerEvents: 'none',
    zIndex: '60',
    transformOrigin: 'center',
    willChange: 'transform, opacity',
  });
  document.body.appendChild(clone);

  const steps = 16;
  const frames: Keyframe[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = 2 * (1 - t) * t * cx + t * t * dx;
    const y = 2 * (1 - t) * t * cy + t * t * dy;
    const scale = 1 + (HOME_CART_FLY.endScale - 1) * t;
    const rotate = HOME_CART_FLY.rotateDeg * t;
    frames.push({
      transform: `translate(${x}px, ${y}px) scale(${scale}) rotate(${rotate}deg)`,
      opacity: t > 0.9 ? 1 - (t - 0.9) * 5 : 1,
    });
  }

  const animation = clone.animate(frames, {
    duration: HOME_CART_FLY.durationMs,
    easing: 'cubic-bezier(0.45, 0, 0.55, 1)',
    fill: 'forwards',
  });
  animation.onfinish = () => {
    clone.remove();
    bounce(target);
  };
  animation.oncancel = () => clone.remove();
}
