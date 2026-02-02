import { useState, useEffect } from "react";
import PropTypes from "prop-types";

import "./movie-list.scss";

import { SwiperSlide, Swiper } from "swiper/react";

import tmdbApi, { category } from "../../api/tmdbApi";

import MovieCard from "../movie-card/MovieCard";

const MovieList = (props) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getList = async () => {
    setLoading(true);
    setError(null);
    let results = [];

    try {
      if (props.type !== "similar") {
        const limit = props.limit || 20;
        const pageCount = Math.ceil(limit / 20);
        const requests = [];
        for (let page = 1; page <= pageCount; page++) {
          const params = { page };
          if (props.category === category.movie) {
            requests.push(tmdbApi.getMoviesList(props.type, { params }));
          } else {
            requests.push(tmdbApi.getTvList(props.type, { params }));
          }
        }
        const responses = await Promise.all(requests);
        results = responses.flatMap((r) => r.results);
        results = results.slice(0, limit);
      } else {
        const response = await tmdbApi.similar(props.category, props.id);
        results = response.results;
      }
      setItems(results);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to load list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getList();
  }, [props.category, props.type, props.id, props.limit]);

  return (
    <div className="movie-list">
      {loading ? (
        <div className="movie-list__loading">Loading...</div>
      ) : error ? (
        <div className="movie-list__error">
          Error: {error}{" "}
          <button className="btn" onClick={getList}>
            Retry
          </button>
        </div>
      ) : (
        <Swiper grabCursor={true} spaceBetween={10} slidesPerView={"auto"}>
          {items.map((item) => (
            <SwiperSlide key={item.id}>
              <MovieCard item={item} category={props.category} />
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </div>
  );
};

MovieList.propTypes = {
  category: PropTypes.string.isRequired,
  type: PropTypes.string.isRequired,
};

export default MovieList;
