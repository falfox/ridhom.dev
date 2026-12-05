import { createServerFn } from '@tanstack/react-start'
import { getNowPlaying } from './spotify.server'

export const fetchNowPlaying = createServerFn().handler(() => getNowPlaying())
