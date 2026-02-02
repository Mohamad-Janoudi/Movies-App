import React, { useState, useEffect, useCallback, Fragment } from "react";
import { useHistory, useParams } from "react-router-dom";

import "./movie-grid.scss";

import MovieCard from "../movie-card/MovieCard";
import Button, { OutlineButton } from "../button/Button";
import Input from "../input/Input";

import tmdbApi, { category, movieType, tvType } from "../../api/tmdbApi";

const MovieGrid = (props) => {
  const [items, setItems] = useState([]);

  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(0);

  const { keyword } = useParams();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const getList = async () => {
    setLoading(true);
    setError(null);
    let response = null;
    try {
      if (keyword === undefined) {
        const params = {};
        switch (props.category) {
          case category.movie:
            response = await tmdbApi.getMoviesList(movieType.upcoming, {
              params,
            });
            break;
          default:
            response = await tmdbApi.getTvList(tvType.popular, { params });
        }
      } else {
        const params = {
          query: keyword,
        };
        response = await tmdbApi.search(props.category, { params });
      }
      setItems(response.results);
      setTotalPage(response.total_pages);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to load items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getList();
  }, [props.category, keyword]);

  const loadMore = async () => {
    let response = null;
    try {
      if (keyword === undefined) {
        const params = {
          page: page + 1,
        };
        switch (props.category) {
          case category.movie:
            response = await tmdbApi.getMoviesList(movieType.upcoming, {
              params,
            });
            break;
          default:
            response = await tmdbApi.getTvList(tvType.popular, { params });
        }
      } else {
        const params = {
          page: page + 1,
          query: keyword,
        };
        response = await tmdbApi.search(props.category, { params });
      }
      setItems([...items, ...response.results]);
      setPage(page + 1);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to load more");
    }
  };

  return (
    <Fragment>
      <div className="section mb-3">
        <MovieSearch category={props.category} keyword={keyword} />
      </div>
      <div className="movie-grid">
        {loading ? (
          <div className="movie-grid__loading">Loading...</div>
        ) : error ? (
          <div className="movie-grid__error">
            Error: {error}{" "}
            <button className="btn" onClick={getList}>
              Retry
            </button>
          </div>
        ) : (
          items.map((item) => (
            <MovieCard category={props.category} item={item} key={item.id} />
          ))
        )}
      </div>
      {page < totalPage ? (
        <div className="movie-grid__loadmore">
          <OutlineButton className="small" onClick={loadMore}>
            Load more
          </OutlineButton>
        </div>
      ) : null}
    </Fragment>
  );
};

const MovieSearch = (props) => {
  const history = useHistory();

  const [keyword, setKeyword] = useState(props.keyword ? props.keyword : "");

  const goToSearch = useCallback(() => {
    if (keyword.trim().length > 0) {
      history.push(`/${category[props.category]}/search/${keyword}`);
    }
  }, [keyword, props.category, history]);

  // Use input-level key handler instead of document listener to avoid global side-effects
  // The Input component now accepts onKeyUp prop and will call goToSearch when Enter is pressed
  // (no additional effect needed here)

  return (
    <div className="movie-search">
      <Input
        type="text"
        placeholder="Enter keyword"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        onKeyUp={(e) => {
          if (e.key === "Enter") {
            goToSearch();
          }
        }}
      />
      <Button className="small" onClick={goToSearch}>
        Search
      </Button>
    </div>
  );
};

export default MovieGrid;
