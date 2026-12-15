import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  type MotionProps,
  type UseInViewOptions,
  type Variants,
} from 'motion/react';
import { useSiteReady } from '../SiteReadyContext';

type MarginType = UseInViewOptions['margin'];

interface BlurFadeProps extends MotionProps {
  children: React.ReactNode;
  className?: string;
  variant?: {
    hidden: { y: number };
    visible: { y: number };
  };
  duration?: number;
  delay?: number;
  offset?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'auto';
  inView?: boolean;
  inViewMargin?: MarginType;
  once?: boolean;
  blur?: string;
}

const getFilter = (v: Variants[string]) =>
  typeof v === 'function' ? undefined : v.filter;

export function BlurFade({
  children,
  className,
  variant,
  duration = 0.32,
  delay = 0,
  offset = 8,
  direction = 'auto',
  inView = false,
  inViewMargin = '0px',
  once = true,
  blur = '0px',
  ...props
}: BlurFadeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isSiteReady = useSiteReady();
  const inViewResult = useInView(ref, { once, margin: inViewMargin });
  const isInView = isSiteReady && (!inView || inViewResult);
  const [autoAxisOrigin, setAutoAxisOrigin] = useState<'top' | 'bottom'>('bottom');

  useEffect(() => {
    if (!inView || inViewResult || !ref.current || direction !== 'auto') return;
    const rect = ref.current.getBoundingClientRect();
    setAutoAxisOrigin(rect.top < window.innerHeight * 0.5 ? 'top' : 'bottom');
  }, [inView, inViewResult, direction]);

  const resolvedDirection =
    direction === 'auto' ? (autoAxisOrigin === 'top' ? 'down' : 'up') : direction;

  const isHorizontal = resolvedDirection === 'left' || resolvedDirection === 'right';
  const hiddenOffset =
    resolvedDirection === 'right' || resolvedDirection === 'down' ? -offset : offset;

  const useBlur = blur !== '0px' && blur !== '0';

  const defaultVariants: Variants = {
    hidden: {
      ...(isHorizontal ? { x: hiddenOffset } : { y: hiddenOffset }),
      opacity: 0,
      ...(useBlur ? { filter: `blur(${blur})` } : {}),
    },
    visible: {
      ...(isHorizontal ? { x: 0 } : { y: 0 }),
      opacity: 1,
      ...(useBlur
        ? {
            filter: 'blur(0px)',
            transitionEnd: {
              filter: 'none',
            },
          }
        : {}),
    },
  };
  const combinedVariants = variant ?? defaultVariants;

  const hiddenFilter = getFilter(combinedVariants.hidden);
  const visibleFilter = getFilter(combinedVariants.visible);

  const shouldTransitionFilter =
    hiddenFilter != null &&
    visibleFilter != null &&
    hiddenFilter !== visibleFilter;

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={combinedVariants}
      transition={{
        delay: isInView ? 0.03 + delay : 0,
        duration: isInView ? duration : Math.min(duration, 0.2),
        ease: 'easeOut',
        ...(shouldTransitionFilter
          ? { filter: { duration: isInView ? duration : Math.min(duration, 0.2) } }
          : {}),
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}
