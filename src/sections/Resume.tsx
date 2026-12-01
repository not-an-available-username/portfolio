import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { SectionHeader } from '../components/ui/SectionHeader';
import { CyberButton } from '../components/ui/CyberButton';
import { NextScreen } from '../components/ui/NextScreen';
import { useSystem } from '../lib/system';
import { CharacterArt } from '../components/character/CharacterArt';

/**
 * Resume viewer. Files live in /public/resume:
 *   Nguyen-Xuan-Phuong-Resume.pdf  — the real CV (exported from CV_Eng.docx)
 *   page-1.webp, page-2.webp       — page renders for browsers without an inline PDF viewer (phones)
 * To update: replace the PDF and re-render the page images, keeping the file names.
 */
const PDF = import.meta.env.BASE_URL + 'resume/Nguyen-Xuan-Phuong-Resume.pdf';
const PAGES = [import.meta.env.BASE_URL + 'resume/page-1.webp', import.meta.env.BASE_URL + 'resume/page-2.webp'];

const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path d="M12 3v12M6 10l6 6 6-6M4 20h16" stroke="currentColor" strokeWidth="2.6" fill="none" />
  </svg>
);

export function Resume() {
  const { go } = useSystem();
  // inline PDF on wide screens with a built-in PDF viewer; page images everywhere else (phones)
  const canInline = () => window.innerWidth >= 900 && (navigator as Navigator & { pdfViewerEnabled?: boolean }).pdfViewerEnabled !== false;
  const [inline, setInline] = useState(canInline);
  useEffect(() => {
    const on = () => setInline(canInline());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);

  return (
    <section className="screen resume" aria-labelledby="resume-title">
      <div className="wrap">
        <div className="resume__bar">
          <SectionHeader id="resume-title" num="05" accent="yellow" title="Resume" />
          <div className="resume__actions">
            <CyberButton size="lg" href={PDF} download="Nguyen-Xuan-Phuong-Resume.pdf" icon={<DownloadIcon />}>
              Download PDF
            </CyberButton>
            <CyberButton size="lg" variant="red" onClick={() => go('home')}>
              Back
            </CyberButton>
          </div>
        </div>

        <div className="resume__stage">
          <motion.div className="resume__doc" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
            {inline ? (
              <iframe className="resume__frame" src={`${PDF}#view=FitH&toolbar=1`} title="Resume of Nguyen Xuan Phuong (PDF)" />
            ) : (
              <div className="resume__pages">
                {PAGES.map((src, i) => (
                  <img key={src} src={src} alt={`Resume page ${i + 1} of ${PAGES.length}`} loading={i ? 'lazy' : 'eager'} />
                ))}
              </div>
            )}
          </motion.div>
          {/* Ivy holding the resume: the paper edge in her art sits on the document's right edge */}
          <motion.div className="resume__holder" initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
            <CharacterArt pose="resume" />
          </motion.div>
        </div>

        <NextScreen from="resume" to="contact" />
      </div>
    </section>
  );
}
