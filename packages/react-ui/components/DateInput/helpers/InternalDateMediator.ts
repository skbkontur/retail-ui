import { InternalDate } from '../../../lib/date/InternalDate.js';
import { InternalDateGetter } from '../../../lib/date/InternalDateGetter.js';
import { InternalDateTransformer } from '../../../lib/date/InternalDateTransformer.js';
import type {
  InputKeyResult,
  InternalDateComponentRaw,
  InternalDateFragment,
  InternalDateTypesOrder,
} from '../../../lib/date/types.js';
import { InternalDateComponentType, InternalDateValidateCheck } from '../../../lib/date/types.js';
import type { DatePickerLocale } from '../../DatePicker/locale/index.js';
import type { DateInputProps } from '../DateInput.js';
import { inputNumber } from './inputNumber.js';

export class InternalDateMediator {
  public iDate: InternalDate = new InternalDate();

  public update = (props: DateInputProps, locale: DatePickerLocale): InternalDateMediator => {
    const start = this.iDate.getRangeStart();
    const min = start && start.toInternalString();
    const end = this.iDate.getRangeEnd();
    const max = end && end.toInternalString();
    const { order, separator } = locale;
    this.iDate.setOrder(order).setSeparator(separator);
    if (props.minDate !== min) {
      this.iDate.setRangeStart(
        props.minDate
          ? new InternalDate({
              order,
              separator,
              value: props.minDate,
            })
          : null,
      );
    }
    if (props.maxDate !== max) {
      this.iDate.setRangeEnd(
        props.maxDate
          ? new InternalDate({
              order,
              separator,
              value: props.maxDate,
            })
          : null,
      );
    }
    if (!props.value || props.value !== this.iDate.toInternalString()) {
      this.iDate.parseInternalValue(props.value);
    }
    return this;
  };

  public inputKey(key: string, type: InternalDateComponentType | null, inputMode: boolean): InputKeyResult {
    const prevValue = this.iDate.get(type);
    if (type === null) {
      const leftMostType = this.getLeftmostType();
      this.clear(leftMostType);
    }

    if (type !== InternalDateComponentType.Year) {
      this.iDate.cutOffExcess(type);
    } else {
      this.iDate.restore(type);
    }
    const maxValue = InternalDateGetter.getDefaultMax(type, this.iDate.getComponentsLikeNumber(), true);
    const { nextValue, nextInputMode } = inputNumber(type, prevValue, key, inputMode, maxValue);
    this.iDate.set(type, nextValue);
    return { inputMode: nextInputMode, changed: nextValue !== prevValue };
  }

  public paste = (pasted: string): InternalDateMediator => {
    this.iDate.parseValue(pasted).restore().cutOffExcess();
    return this;
  };

  public restore = (): boolean => {
    if (this.iDate.isIncomplete()) {
      const restored = this.iDate.clone().restore();
      if (!this.iDate.isEqual(restored)) {
        this.iDate.duplicateOf(restored);
      }
      return true;
    }
    return false;
  };

  public shiftDateComponent(type: InternalDateComponentType | null, step: number): boolean {
    const calculatedType = type ?? this.getLeftmostType();

    const iDate = this.iDate.clone();
    const start = iDate.getRangeStart();
    const end = iDate.getRangeEnd();

    const rangeValidation = { checks: [InternalDateValidateCheck.Range] };
    const isValidRange = iDate.validate(rangeValidation);
    if (!isValidRange) {
      // Если дата уже вне диапазона, пробуем подставить ближайшую границу.
      if (start && InternalDateGetter.max([iDate, start]) === start) {
        iDate.duplicateOf(start);
      } else if (end && InternalDateGetter.min([iDate, end]) === end) {
        iDate.duplicateOf(end);
      }
    } else {
      // Стрелка меняет выбранный день, месяц или год на единицу.
      iDate.shift(calculatedType, step, { isRange: false, isLoop: true, isCutFeb: true });
    }

    // Проверяем, что дата не раньше minDate и не позже maxDate.
    // Если результат вне диапазона, оставляем прежнюю дату.
    if (!iDate.validate(rangeValidation)) {
      return false;
    }

    const changed = !this.iDate.isEqual(iDate);
    this.iDate = iDate;
    return changed;
  }

  public getShiftedType(type: InternalDateComponentType | null, step: number): InternalDateComponentType | null {
    const typesOrder = this.getTypesOrder();
    const index = type === null ? 0 : typesOrder.indexOf(type);
    const nextIndex = index + step;

    // Если выделено всё поле, то в завимости от направления перемещения, выделям крайний компонент
    if (type === InternalDateComponentType.All) {
      return step < 0 ? typesOrder[0] : typesOrder[2];
    }

    // Если текущий компонент "год", и он не пуст, то при перемещении выделения "восстанавливаем" значение года
    if (type === InternalDateComponentType.Year && this.iDate.getYear() !== null) {
      this.iDate.restore(type);
    }

    const shiftedType = typesOrder[nextIndex];
    return typeof shiftedType === 'number' ? shiftedType : type;
  }

  public getFragments = (): InternalDateFragment[] =>
    this.iDate.toFragments({
      withSeparator: true,
      withPad: true,
    });

  public deleteOneCharRight = (type: InternalDateComponentType, inputMode: boolean): void => {
    let prev = this.iDate.get(type);
    prev = String(inputMode ? prev : InternalDateTransformer.padDateComponent(type, prev));
    const next = prev.replace(/.$/, '') || null;
    this.iDate.set(type, next);
  };

  public isChangedLocale = (locale: DatePickerLocale): boolean =>
    locale.order !== this.iDate.getOrder() || locale.separator !== this.iDate.getSeparator();

  public isNull = (type: InternalDateComponentType | null): boolean => this.iDate.get(type) === null;

  public isEmpty = (): boolean => this.iDate.isEmpty();

  public get = (type: InternalDateComponentType | null): InternalDateComponentRaw => this.iDate.get(type);

  public clear = (type: InternalDateComponentType | null): InternalDate => this.iDate.set(type, null);

  public validateString = (value: string): boolean =>
    InternalDateTransformer.parseValueToDate(value, this.iDate.getOrder()) !== null;

  public getString = (): string => (this.iDate.isEmpty() ? '' : this.iDate.toString());

  public getInternalString = (): string => (this.iDate.isEmpty() ? '' : this.iDate.toInternalString());

  public getTypesOrder = (): InternalDateTypesOrder =>
    this.iDate.toFragments().map(({ type }) => type) as InternalDateTypesOrder;

  public getLeftmostType = (): InternalDateComponentType => this.getTypesOrder()[0];

  public getRightmostType = (): InternalDateComponentType => this.getTypesOrder()[2];
}
