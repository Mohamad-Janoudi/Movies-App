import { useState, useEffect, useRef } from "react";

import SwiperCore, { Autoplay } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";

import Button, { OutlineButton } from "../button/Button";
import Modal, { ModalContent } from "../modal/Modal";

import tmdbApi, { category, movieType } from "../../api/tmdbApi";
import apiConfig from "../../api/apiConfig";

import "./hero-slide.scss";
import { useHistory } from "react-router-dom";
import PropTypes from "prop-types";

SwiperCore.use([Autoplay]);

const HeroSlide = () => {
  const [movieItems, setMovieItems] = useState([]);
  const [trailer, setTrailer] = useState({ itemId: null, src: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getMovies = async () => {
    setLoading(true);
    setError(null);
    const params = { page: 1 };
    try {
      const response = await tmdbApi.getMoviesList(movieType.popular, {
        params,
      });
      setMovieItems(response.results.slice(1, 8));
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to load movies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getMovies();
  }, []);

  const openTrailer = async (id) => {
    const videos = await tmdbApi.getVideos(category.movie, id);
    if (videos.results.length > 0) {
      const videoSrc = "https://www.youtube.com/embed/" + videos.results[0].key;
      setTrailer({ itemId: id, src: videoSrc });
    } else {
      setTrailer({ itemId: id, src: null });
    }
  };

  const closeTrailer = () => {
    setTrailer({ itemId: null, src: "" });
  };

  return (
    <div className="hero-slide">
      {loading ? (
        <div className="hero-slide__loading">Loading featured movies...</div>
      ) : error ? (
        <div className="hero-slide__error">
          <div>Error: {error}</div>
          <button className="btn" onClick={getMovies}>
            Retry
          </button>
        </div>
      ) : (
        <>
          <Swiper
            modules={[Autoplay]}
            grabCursor={true}
            spaceBetween={0}
            slidesPerView={1}
            autoplay={{ delay: 5000 }}
          >
            {movieItems.map((item) => (
              <SwiperSlide key={item.id}>
                {({ isActive }) => (
                  <HeroSlideItem
                    item={item}
                    className={`${isActive ? "active" : ""}`}
                    onOpenTrailer={openTrailer}
                  />
                )}
              </SwiperSlide>
            ))}
          </Swiper>
          {movieItems.map((item) => (
            <TrailerModal
              key={item.id}
              item={item}
              active={trailer.itemId === item.id}
              videoSrc={trailer.src}
              onClose={closeTrailer}
            />
          ))}
        </>
      )}
    </div>
  );
};

const HeroSlideItem = (props) => {
  const history = useHistory();

  const item = props.item;

  const background = apiConfig.originalImage(
    item.backdrop_path ? item.backdrop_path : item.poster_path,
  );

  return (
    <div
      className={`hero-slide__item ${props.className}`}
      style={{ backgroundImage: `url(${background})` }}
    >
      <div className="hero-slide__item__content container">
        <div className="hero-slide__item__content__info">
          <h2 className="title">{item.title}</h2>
          <div className="overview">{item.overview}</div>
          <div className="btns">
            <Button onClick={() => history.push("/movie/" + item.id)}>
              Watch now
            </Button>
            <OutlineButton onClick={() => props.onOpenTrailer(item.id)}>
              Watch trailer
            </OutlineButton>
          </div>
        </div>
        <div className="hero-slide__item__content__poster">
          <img src={apiConfig.w500Image(item.poster_path)} alt={item.title} />
        </div>
      </div>
    </div>
  );
};

const TrailerModal = ({ item, active, videoSrc, onClose }) => {
  const iframeRef = useRef(null);

  useEffect(() => {
    if (iframeRef.current) {
      iframeRef.current.setAttribute("src", active && videoSrc ? videoSrc : "");
    }
  }, [active, videoSrc]);

  return (
    <Modal active={!!active} id={`modal_${item.id}`} onClose={onClose}>
      <ModalContent onClose={onClose}>
        {videoSrc ? (
          <iframe
            ref={iframeRef}
            width="100%"
            height="500px"
            title="trailer"
          ></iframe>
        ) : (
          <div className="no-trailer">No trailer</div>
        )}
      </ModalContent>
    </Modal>
  );
};

HeroSlideItem.propTypes = {
  item: PropTypes.object.isRequired,
  className: PropTypes.string,
  onOpenTrailer: PropTypes.func,
};

TrailerModal.propTypes = {
  item: PropTypes.object.isRequired,
  active: PropTypes.bool,
  videoSrc: PropTypes.string,
  onClose: PropTypes.func,
};

export default HeroSlide;
