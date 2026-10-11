import Image from "next/image";

export default function Home() {
  return (
    <main className="coming-soon" aria-labelledby="coming-soon-title">
      <div className="coming-soon__content">
        <picture className="coming-soon__logo-wrap">
          <source media="(max-width: 520px)" srcSet="/vertical-logo.png" />
          <Image
            className="coming-soon__logo"
            src="/horizontal-logo.png"
            alt="MERA SINDHI SAATHI — मेरा सिंधी साथी"
            width={1774}
            height={887}
            priority
            sizes="(max-width: 520px) 76vw, (max-width: 900px) 78vw, 710px"
          />
        </picture>

        <div className="coming-soon__message">
          <h1 id="coming-soon-title">Coming Soon</h1>
          <p lang="hi">जल्द आ रहा है</p>
        </div>
      </div>
    </main>
  );
}
