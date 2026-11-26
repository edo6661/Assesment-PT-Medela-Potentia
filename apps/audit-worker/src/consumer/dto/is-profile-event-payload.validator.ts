import {
  registerDecorator,
  type ValidationArguments,
  type ValidationOptions,
  ValidatorConstraint,
  type ValidatorConstraintInterface,
} from 'class-validator';
import { isProfileEventPayload } from '../profile-event.js';

@ValidatorConstraint({ name: 'isProfileEventPayload', async: false })
export class IsProfileEventPayloadConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, args: ValidationArguments): boolean {
    return isProfileEventPayload(readEventType(args.object), value);
  }

  defaultMessage(): string {
    return 'payload does not match eventType';
  }
}

export function IsProfileEventPayload(validationOptions?: ValidationOptions) {
  return (object: object, propertyName: string): void => {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsProfileEventPayloadConstraint,
    });
  };
}

function readEventType(host: object): unknown {
  if ('eventType' in host) {
    return host.eventType;
  }

  return undefined;
}
