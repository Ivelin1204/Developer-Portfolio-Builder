import { motion, type Variants } from 'motion/react';
import { Fragment, type CSSProperties } from 'react';

interface Props {
  text: string;
  className?: string;
  style?: CSSProperties;
  /** Start the reveal (the characters stay hidden until then). */
  play: boolean;
  delay?: number;
}

const char: Variants = {
  hidden: { rotateX: -90, opacity: 0, y: '0.25em' },
  show: { rotateX: 0, opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

/**
 * A heading whose characters flip up into place one after another.
 * Words stay unbroken (each is an inline-block), and screen readers get the plain text.
 */
export function SplitReveal({ text, className, style, play, delay = 0 }: Props) {
  const words = text.split(' ');
  const count = text.replace(/\s/g, '').length;
  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: Math.min(0.035, 0.5 / count), delayChildren: delay } },
  };

  return (
    <motion.h1
      className={`split ${className ?? ''}`}
      style={style}
      aria-label={text}
      variants={container}
      initial="hidden"
      animate={play ? 'show' : 'hidden'}
    >
      {words.map((word, wi) => (
        <Fragment key={wi}>
          <span className="split-word" aria-hidden="true">
            {Array.from(word).map((c, ci) => (
              <motion.span key={ci} className="split-char" variants={char} style={{ transformPerspective: 600, originZ: -18 }}>
                {c}
              </motion.span>
            ))}
          </span>
          {wi < words.length - 1 && ' '}
        </Fragment>
      ))}
    </motion.h1>
  );
}
