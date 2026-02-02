import { BrowserRouter, Route } from "react-router-dom";
import { Fragment } from "react";

import "./App.scss";
import "swiper/swiper.min.css";
import "./assets/boxicons-2.0.7/css/boxicons.css";

import Routes from "./config/Routes";

import Header from "./components/header/Header";
import Footer from "./components/footer/Footer";

function App() {
  return (
    <BrowserRouter>
      <Route
        render={(props) => (
          <Fragment>
            <Header {...props} />
            <Routes />
            <Footer />
          </Fragment>
        )}
      />
    </BrowserRouter>
  );
}
export default App;