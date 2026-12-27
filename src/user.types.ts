import { ObjectType, Field, Int, Float } from '@nestjs/graphql'

@ObjectType()
export class AccountType {
  @Field(() => Int)
  id!: number;

  @Field()
  currency!: string;

  @Field(() => Float)
  balance!: number;

  @Field(() => Float)
  available!: number;
}

@ObjectType()
export class UserType {
  @Field(() => Int)
  id!: number;

  @Field()
  name!: string;

  @Field(() => [AccountType])
  accounts!: AccountType[];
}
