import React from 'react';
import { FaPlay } from 'react-icons/fa';

const MusicCard = ({ song, onPlay }) => {
  if (!song) return null;

  return (
    <div
      onClick={() => onPlay(song)}
      className="bg-gray-800 hover:bg-gray-700 rounded-lg p-4 w-44 cursor-pointer transition duration-200 shadow-md"
      role="button"
      tabIndex={0}
      onKeyDown={e => { if (e.key === 'Enter') onPlay(song); }}
      aria-label={`Play ${song.title} by ${song.artist}`}
    >
      <img
        src={song.cover || 'https://via.placeholder.com/150'}
        alt={song.title}
        className="w-full h-32 object-cover rounded-md mb-2"
      />
      <div className="text-white text-sm font-semibold truncate">{song.title}</div>
      <div className="text-gray-400 text-xs truncate">{song.artist}</div>

      <div className="mt-2 flex justify-end">
        <button
          className="text-green-500 hover:text-green-400 transition"
          onClick={e => {
            e.stopPropagation(); // prevent card click
            onPlay(song);
          }}
          aria-label={`Play ${song.title}`}
        >
          <FaPlay />
        </button>
      </div>
    </div>
  );
};

export default MusicCard;
