import { defineRelations } from 'drizzle-orm';
import * as schema from './schema';

export const relations = defineRelations(
  schema,
  ({ many, one, users, tasks }) => ({
    users: {
      tasks: many.tasks(),
    },
    tasks: {
      user: one.users({
        from: tasks.userId,
        to: users.id,
      }),
    },
  }),
);
