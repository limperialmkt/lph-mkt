export function GateBrand({ loading = false }: { loading?: boolean }) {
  return (
    <>
      <div className="gate-mark" aria-hidden="true">
        LH
        <i />
      </div>
      <p className="eyebrow">LPH-MARKETING</p>
      {loading ? (
        <div className="gate-progress" aria-hidden="true">
          <span />
        </div>
      ) : null}
    </>
  );
}
