export const OpeningAnimation = () => {
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `try { if (sessionStorage.getItem('zl-intro-seen')) { document.documentElement.dataset.introSeen = '1'; } else { sessionStorage.setItem('zl-intro-seen', '1'); setTimeout(function(){ document.documentElement.dataset.introSeen = '1'; }, 1400); } } catch (error) {}`,
        }}
      />
      <div className="zl-intro" aria-hidden="true">
        <div className="zl-intro-curtain">
          <div className="zl-intro-brand">
            <div className="zl-intro-logo" />
            <div className="zl-intro-wordmark" />
          </div>
        </div>
        <div className="zl-intro-ribbon" />
      </div>
    </>
  );
};
