import { Fragment, useState, useEffect, useRef } from "react";

import { useParams } from "react-router-dom";

import tmdbApi from "../../api/tmdbApi";
import "./video-list.scss";

const VideoList = (props) => {
  const { category } = useParams();

  const [videos, setVideos] = useState([]);

  useEffect(() => {
    const getVideos = async () => {
      const res = await tmdbApi.getVideos(category, props.id);
      setVideos(res.results.slice(0, 5));
    };
    getVideos();
  }, [category, props.id]);

  return (
    <div className="video-list">
      {videos.map((item) => (
        <Video key={item.id || item.key} item={item} />
      ))}
    </div>
  );
};

const Video = (props) => {
  const item = props.item;

  const iframeRef = useRef(null);

  useEffect(() => {
    const setHeight = () => {
      if (!iframeRef.current) return;
      const height = (iframeRef.current.offsetWidth * 9) / 16 + "px";
      iframeRef.current.setAttribute("height", height);
    };

    setHeight();
    window.addEventListener("resize", setHeight);
    return () => {
      window.removeEventListener("resize", setHeight);
    };
  }, []);

  return (
    <div className="video">
      <iframe
        src={`https://www.youtube.com/embed/${item.key}`}
        ref={iframeRef}
        width="100%"
        title={`${item.name} — Video`}
        allowFullScreen
        loading="lazy"
      ></iframe>
      <div className="video__title">
        <h2>{item.name}</h2>
      </div>
    </div>
  );
};

export default VideoList;
