import { Module } from '@nestjs/common';
import { GenresController } from './genres.controller';
import { GenresService } from './genres.service';
import { RolesGuard } from '../auth/roles.guard';

@Module({ controllers: [GenresController], providers: [GenresService, RolesGuard] })
export class GenresModule {}
