import Nav from "./components/Nav";

export default function Home() {
  return (
    <>
      <Nav />
      <div className="card" style={{marginTop:16}}>
        <div className="page-header">
          <div>
            <h1 className="h1">Inventory & Sales Tracker</h1>
            <p className="h2">Minimal — clean — easy to use. Start by adding products.</p>
          </div>
        </div>

        <div style={{marginTop:8}}>
          <p className="small">This demo uses a simple UI. Backend routes will be connected next.</p>
        </div>
      </div>
    </>
  );
}
