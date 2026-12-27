import { Args, Query, Resolver } from '@nestjs/graphql';
import { UserType } from './user.types.ts';
import { PrismaService } from './prisma/prisma.service.ts';

@Resolver()
export class AppResolver {
  constructor(private readonly prisma: PrismaService) { }

  @Query(() => String)
  ping(): string {
    return 'pong';
  }

  @Query(() => UserType, { nullable: true })
  async user(@Args('name') name: string) {
    const user = await this.prisma.user.findFirst({
      where: { name },
      include: {
        accounts: {
          include: {
            incoming: true,
            outgoing: {
              include: {
                children: true
              }
            }
          },
        }
      }
    })

    if (!user) {
      return null
    }

    return {
      ...user,
      accounts: user.accounts.map((account) => {
        // 1. Считаем входящие COMPLETED
        const incoming = account.incoming
          .filter((tx) => tx.status === "COMPLETED")
          .reduce((sum, tx) => sum + tx.amount, 0)

        // 2. Считаем исходящие COMPLETED
        const outgoing = account.outgoing
          .filter((tx) => tx.status === "COMPLETED")
          .reduce((sum, tx) => sum + tx.amount, 0)

        // 3. Рассчитываем Balance
        const balance = incoming - outgoing;

        // 4. Считаем остаток каждого исходящего HOLD
        const activeHolds = account.outgoing
          .filter(holding => holding.status === 'HELD')
          .reduce((total, hold) => {
            // Учитываем только детей того же направления
            const children = hold.children.filter(
              (child) =>
                child.accountFromId === hold.accountFromId &&
                child.accountToId === hold.accountToId
            )
            const completed = children
              .filter((child) => child.status === 'COMPLETED')
              .reduce((sum, child) => sum + child.amount, 0)

            const failed = children
              .filter((child) => child.status === 'FAILED')
              .reduce((sum, child) => sum + child.amount, 0)

            const remaining = Math.max(0, hold.amount - completed - failed)

            return total + remaining;
          }, 0)

        // 5. Рассчитываем Available
        const available = balance - activeHolds;

        return {
          id: account.id,
          currency: account.currency,
          balance: Number(balance.toFixed(2)),
          available: Number(balance.toFixed(2))
        }
      })
    }
  }
}
