import { Logo } from "@/components/brand/Logo";
import { SITE_NAME } from "@/config/site";

/** Full-screen brand loader: petal field, white logo in a liquid water blob. */
export function PageLoader({ label = "Зареждане" }: { label?: string }) {
  return (
    <div className="page-loader" role="status" aria-live="polite" aria-label={label}>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <filter id="page-loader-goo" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
            />
          </filter>
          {/* Phones: smaller drops need a finer blur, or the threshold swallows them. */}
          <filter id="page-loader-goo-sm" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" />
          </filter>
        </defs>
      </svg>

      <div className="page-loader__stage">
        <div className="page-loader__water" aria-hidden="true" style={{ filter: "url(#page-loader-goo)" }}>
          <span className="page-loader__blob page-loader__blob--main" />
          <span className="page-loader__blob page-loader__blob--wave" />
          <span className="page-loader__drop page-loader__drop--1">
            <i />
          </span>
          <span className="page-loader__drop page-loader__drop--2">
            <i />
          </span>
          <span className="page-loader__drop page-loader__drop--3">
            <i />
          </span>
          <span className="page-loader__drop page-loader__drop--4">
            <i />
          </span>
          <span className="page-loader__drop page-loader__drop--5">
            <i />
          </span>
          <span className="page-loader__drop page-loader__drop--6">
            <i />
          </span>
          <span className="page-loader__drop page-loader__drop--7">
            <i />
          </span>
          <span className="page-loader__ripple page-loader__ripple--a" />
          <span className="page-loader__ripple page-loader__ripple--b" />
        </div>
        <div className="page-loader__sheen" aria-hidden="true" />
        <div className="page-loader__logo">
          <Logo variant="primary" className="page-loader__mark" />
        </div>
      </div>
      <span className="sr-only">
        {SITE_NAME} – {label}
      </span>
    </div>
  );
}
