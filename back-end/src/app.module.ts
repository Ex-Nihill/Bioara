import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { createObserveModule } from '@nestjs/observe';
import { Connection } from 'mongoose';
import { AuthModule } from './modules/auth/auth.module.js';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

import { ProdutosModule } from './modules/produtos/produtos.module.js';
import { PedidosModule } from './modules/pedidos/pedidos/pedidos.module.js';
import { UsuariosModule } from './modules/usuarios/usuarios/usuarios.module.js';
import { CarrinhoModule } from './modules/carrinho/carrinho.module.js';
import { FavoritosModule } from './modules/favoritos/favoritos.module.js';


export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: `${config.get<string>('DATABASE_URL')}/${config.get<string>('MONGO_DB_NAME')}`,
        onConnectionCreate: (connection: Connection) => {
          connection.on('connected', () => {
            console.log('Banco de dados conectado com sucesso!');
            console.log('Banco utilizado:', connection.name);
          });
        },
      }),
    }),

    ProdutosModule,
    PedidosModule,
    UsuariosModule,
    AuthModule,
    CarrinhoModule,
    FavoritosModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}