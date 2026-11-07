import { Suspense } from "react";
import Spinner from "../components/Spinner.jsx";

// Wraps a lazy-loaded component so React shows a spinner while its code downloads.
function Loadable(Component) {
  return function LoadableComponent(props) {
    return (
      <Suspense fallback={<Spinner label="Cargando vista" />}>
        <Component {...props} />
      </Suspense>
    );
  };
}

export default Loadable;
