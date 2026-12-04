import { PERSONAL_INFO, SOCIAL_LINKS } from '@/data';
import { useRandomQuote } from '@/hooks';
import { SocialIcon } from '@/components/ui';

import styles from './footer.module.css';

// "This is the way." — The Mandalorian

export const Footer = (): React.JSX.Element => {
  const { quote, nextQuote } = useRandomQuote();

  return (
    <footer className={styles.footer}>
      <div className={styles.content}>
        <button
          type="button"
          className={styles.quoteBtn}
          onClick={nextQuote}
          title="Click for another quote"
          aria-label="Show another Star Wars quote"
        >
          <blockquote className={styles.quote}>
            <p className={styles.quoteText}>&ldquo;{quote.text}&rdquo;</p>
            <cite className={styles.quoteAuthor}>— {quote.author}</cite>
          </blockquote>
        </button>

        <div className={styles.divider} />

        <div className={styles.socials}>
          {SOCIAL_LINKS.map((link) => (
            <SocialIcon
              key={link.id}
              icon={link.icon}
              url={link.url}
              label={link.label}
            />
          ))}
        </div>

        <p className={styles.copyright}>
          ©{''}
          {PERSONAL_INFO.name}. All rights reserved.
        </p>
        <p className={styles.tagline}>
          Built with the Force, React & TypeScript.
        </p>
        <p className={styles.disclaimer}>
          Fan tribute. Not affiliated with, or endorsed by, Lucasfilm Ltd. Star
          Wars names and locations belong to their respective owners.
        </p>
      </div>
    </footer>
  );
};
