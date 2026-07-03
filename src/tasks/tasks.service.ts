import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { db } from 'src/db';
import { tasks } from 'src/db/schema';
import { and, eq } from 'drizzle-orm';

@Injectable()
export class TasksService {
  async findAllForUser(userId: string) {
    return db.query.tasks.findMany({
      where: {
        userId: { eq: userId },
      },
    });
  }

  async create(userId: string, createTaskDto: CreateTaskDto) {
    const [task] = await db
      .insert(tasks)
      .values({ ...createTaskDto, userId })
      .returning();

    return task;
  }

  async findByIdAndUser(id: string, userId: string) {
    const task = await db.query.tasks.findFirst({
      where: {
        id: { eq: id },
      },
    });

    if (!task) throw new NotFoundException('Task not found');

    if (task.userId !== userId) {
      throw new ForbiddenException('You do not own this task');
    }

    return task;
  }

  async update(id: string, userId: string, updateTaskDto: UpdateTaskDto) {
    await this.findByIdAndUser(id, userId);

    const [updated] = await db
      .update(tasks)
      .set({ ...updateTaskDto, updatedAt: new Date() })
      .where(and(eq(tasks.id, id), eq(tasks.userId, userId)))
      .returning();

    return updated;
  }

  async delete(id: string, userId: string) {
    await this.findByIdAndUser(id, userId);

    await db.delete(tasks).where(eq(tasks.id, id));

    return { message: 'Task deleted successfully' };
  }
}
