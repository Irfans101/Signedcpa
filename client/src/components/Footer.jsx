import BrainLogo from './icons/BrainLogo';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="lb-footer">
      <div className="lb-footer__edge" aria-hidden="true" />

      <div className="lb-footer__inner">
        <div className="lb-footer__brand">
          <BrainLogo id="footer-brain" className="lb-footer__logo" />
          <div className="lb-footer__brand-text">
            <span>BRAINIAX</span>
            <span className="lb-footer__bpo">BPO</span>
          </div>
        </div>

        <p className="lb-footer__motto">FOCUS • COMMITMENT • RESULTS</p>

        <div className="lb-footer__cta">
          <span className="lb-footer__script">Keep Pushing</span>
          <span className="lb-footer__best">BE THE BEST!</span>
        </div>
      </div>
    </footer>
  );
}
