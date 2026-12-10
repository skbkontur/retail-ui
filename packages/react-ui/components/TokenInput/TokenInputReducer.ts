import { ComboBoxRequestStatus } from '../../internal/CustomComboBox/CustomComboBoxTypes.js';
import { DefaultState } from './TokenInput.js';
import type { TokenInputState } from './TokenInput.js';

export interface TokenInputInternalState<T> extends TokenInputState<T> {
  requestStatus: ComboBoxRequestStatus;
}

export interface TokenInputAction {
  type: TokenInputActionType;
  payload?: any;
}

export const TokenActions = {
  SET_INPUT_VALUE_WIDTH: 'SET_INPUT_VALUE_WIDTH',
  SET_INPUT_VALUE_HEIGHT: 'SET_INPUT_VALUE_HEIGHT',
  UPDATE_QUERY: 'UPDATE_QUERY',
  SET_FOCUS_IN: 'SET_FOCUS_IN',
  SET_PREVENT_BLUR: 'SET_PREVENT_BLUR',
  BLUR: 'BLUR',
  SET_AUTOCOMPLETE_ITEMS: 'SET_AUTOCOMPLETE_ITEMS',
  SET_ACTIVE_TOKENS: 'SET_ACTIVE_TOKENS',
  REMOVE_ALL_ACTIVE_TOKENS: 'REMOVE_ALL_ACTIVE_TOKENS',
  SET_LOADING: 'SET_LOADING',
  SET_REQUEST_FAILURE: 'SET_REQUEST_FAILURE',
  CLEAR_INPUT: 'CLEAR_INPUT',
  RESET: 'RESET',
  SET_EDITING_TOKEN_INDEX: 'SET_EDITING_TOKEN_INDEX',
  REMOVE_EDITING_TOKEN_INDEX: 'REMOVE_EDITING_TOKEN_INDEX',
  SET_TEMPORARY_QUERY: 'SET_TEMPORARY_QUERY',
  REMOVE_TEMPORARY_QUERY: 'REMOVE_TEMPORARY_QUERY',
  SET_SHOW_MOBILE_POPUP: 'SET_SHOW_MOBILE_POPUP',
  SET_CLOSE_MOBILE_POPUP: 'SET_CLOSE_MOBILE_POPUP',
  SET_ACTIVE_DESCENDANT: 'SET_ACTIVE_DESCENDANT',
};

export type TokenInputActionType = keyof typeof TokenActions;

export function tokenInputReducer<T = string>(
  state: TokenInputInternalState<T>,
  action: TokenInputAction,
): Pick<TokenInputInternalState<T>, never> {
  const payload = action.payload;
  switch (action.type) {
    case TokenActions.SET_INPUT_VALUE_WIDTH: {
      return { inputValueWidth: payload };
    }
    case TokenActions.SET_INPUT_VALUE_HEIGHT: {
      return { inputValueHeight: payload };
    }
    case TokenActions.UPDATE_QUERY: {
      return { inputValue: payload, activeItemId: undefined };
    }
    case TokenActions.SET_FOCUS_IN: {
      return { inFocus: true };
    }
    case TokenActions.SET_PREVENT_BLUR: {
      return { preventBlur: payload };
    }
    case TokenActions.SET_AUTOCOMPLETE_ITEMS: {
      return { autocompleteItems: payload, loading: false, requestStatus: ComboBoxRequestStatus.Unknown };
    }
    case TokenActions.SET_ACTIVE_TOKENS: {
      return payload.length > 0 ? { activeTokens: payload, activeItemId: undefined } : { activeTokens: payload };
    }
    case TokenActions.BLUR: {
      return {
        inFocus: false,
        preventBlur: false,
        autocompleteItems: undefined,
        activeTokens: [],
        loading: false,
        requestStatus: ComboBoxRequestStatus.Unknown,
        activeItemId: undefined,
      };
    }
    case TokenActions.REMOVE_ALL_ACTIVE_TOKENS: {
      return { activeTokens: [] };
    }
    case TokenActions.CLEAR_INPUT: {
      return {
        inputValue: '',
        autocompleteItems: undefined,
        requestStatus: ComboBoxRequestStatus.Unknown,
        activeItemId: undefined,
      };
    }
    case TokenActions.SET_LOADING: {
      return payload ? { loading: true } : { loading: false, requestStatus: ComboBoxRequestStatus.Unknown };
    }
    case TokenActions.SET_REQUEST_FAILURE: {
      return {
        loading: false,
        autocompleteItems: undefined,
        requestStatus: ComboBoxRequestStatus.Failed,
      };
    }
    case TokenActions.RESET: {
      return DefaultState;
    }
    case TokenActions.SET_EDITING_TOKEN_INDEX: {
      return { editingTokenIndex: payload };
    }
    case TokenActions.REMOVE_EDITING_TOKEN_INDEX: {
      return { editingTokenIndex: -1 };
    }
    case TokenActions.SET_TEMPORARY_QUERY: {
      return { reservedInputValue: payload };
    }
    case TokenActions.REMOVE_TEMPORARY_QUERY: {
      return { reservedInputValue: undefined };
    }
    case TokenActions.SET_SHOW_MOBILE_POPUP: {
      return { showMobilePopup: true };
    }
    case TokenActions.SET_CLOSE_MOBILE_POPUP: {
      return {
        showMobilePopup: false,
        inFocus: false,
        preventBlur: false,
        autocompleteItems: undefined,
        activeTokens: [],
        loading: false,
        requestStatus: ComboBoxRequestStatus.Unknown,
        activeItemId: undefined,
      };
    }
    case TokenActions.SET_ACTIVE_DESCENDANT: {
      return { activeItemId: payload };
    }
    default:
      return state;
  }
}
