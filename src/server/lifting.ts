import { createServerFn } from '@tanstack/react-start'
import { getLifting } from './lifting.server'

export const fetchLifting = createServerFn().handler(() => getLifting())
