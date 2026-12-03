import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PlatformModule } from './platform/platform.module';
import { AccountingModule } from './accounting/accounting.module';
import { CrmModule } from './crm/crm.module';
import { SalesModule } from './sales/sales.module';
import { InventoryModule } from './inventory/inventory.module';
import { PurchasingModule } from './purchasing/purchasing.module';
import { PayrollModule } from './payroll/payroll.module';
import { TaxModule } from './tax/tax.module';
import { NotifyModule } from './notify/notify.module';
import { HealthController } from './health.controller';

const throttleTtlMs = Number(process.env.THROTTLE_TTL_MS ?? 60_000);
const throttleLimit = Number(process.env.THROTTLE_LIMIT ?? 100);

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: throttleTtlMs,
        limit: throttleLimit,
      },
    ]),
    PlatformModule,
    AccountingModule,
    CrmModule,
    SalesModule,
    InventoryModule,
    PurchasingModule,
    PayrollModule,
    TaxModule,
    NotifyModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
