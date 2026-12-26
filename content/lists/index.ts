// Every list on the site. To add one: create its file, then add two lines here.
import type { MovieList } from '../types.ts';
import nickReinerMoviesTvShows from './nick-reiner-movies-tv-shows.ts';
import sydneySweeneyMoviesTvShows from './sydney-sweeney-movies-tv-shows.ts';
import leonardoDicaprioMovies from './leonardo-dicaprio-movies.ts';
import willFerrellMoviesTvShows from './will-ferrell-movies-tv-shows.ts';
import bradPittMoviesTvShows from './brad-pitt-movies-tv-shows.ts';
import moviesLikeShutterIsland from './movies-like-shutter-island.ts';
import moviesLikeDune from './movies-like-dune.ts';
import moviesLikeWeapons from './movies-like-weapons.ts';

export const allLists: MovieList[] = [
  nickReinerMoviesTvShows,
  sydneySweeneyMoviesTvShows,
  leonardoDicaprioMovies,
  willFerrellMoviesTvShows,
  bradPittMoviesTvShows,
  moviesLikeShutterIsland,
  moviesLikeDune,
  moviesLikeWeapons,
];
