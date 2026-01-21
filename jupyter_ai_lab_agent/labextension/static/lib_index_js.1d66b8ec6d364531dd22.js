"use strict";
(self["webpackChunk_jupyter_ai_jupyternaut"] = self["webpackChunk_jupyter_ai_jupyternaut"] || []).push([["lib_index_js"],{

/***/ "./lib/components/chat-settings.js":
/*!*****************************************!*\
  !*** ./lib/components/chat-settings.js ***!
  \*****************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ChatSettings: () => (/* binding */ ChatSettings)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _mui_system__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @mui/system */ "./node_modules/@mui/system/esm/Box/Box.js");
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @mui/material */ "webpack/sharing/consume/default/@mui/material/@mui/material");
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_mui_material__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _mui_icons_material_Settings__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @mui/icons-material/Settings */ "./node_modules/@mui/icons-material/Settings.js");
/* harmony import */ var _mui_icons_material_WarningAmber__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @mui/icons-material/WarningAmber */ "./node_modules/@mui/icons-material/WarningAmber.js");
/* harmony import */ var _settings_model_id_input__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./settings/model-id-input */ "./lib/components/settings/model-id-input.js");
/* harmony import */ var _settings_model_parameters_input__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./settings/model-parameters-input */ "./lib/components/settings/model-parameters-input.js");
/* harmony import */ var _settings_stream_mode_input__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./settings/stream-mode-input */ "./lib/components/settings/stream-mode-input.js");
/* harmony import */ var _settings_secrets_section__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./settings/secrets-section */ "./lib/components/settings/secrets-section.js");









const MODEL_ID_HELP = (react__WEBPACK_IMPORTED_MODULE_0___default().createElement("p", null,
    "You may provide any model ID accepted by LiteLLM. Details can be found from the",
    ' ',
    react__WEBPACK_IMPORTED_MODULE_0___default().createElement("a", { href: "https://docs.litellm.ai/docs/providers", target: "_blank", rel: "noopener noreferrer" }, "LiteLLM documentation"),
    "."));
/**
 * Component that returns the settings view in the chat panel.
 */
function ChatSettings(props) {
    const [completionModel, setCompletionModel] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null);
    const [chatModel, setChatModel] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null);
    const [isCompleterEnabled, setIsCompleterEnabled] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(props.completionProvider && props.completionProvider.isEnabled());
    /**
     * Effect: Listen to JupyterLab completer settings updates on initial render
     * and update the `isCompleterEnabled` state variable accordingly.
     */
    (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
        var _a;
        const refreshCompleterState = () => {
            setIsCompleterEnabled(props.completionProvider && props.completionProvider.isEnabled());
        };
        (_a = props.completionProvider) === null || _a === void 0 ? void 0 : _a.settingsChanged.connect(refreshCompleterState);
        return () => {
            var _a;
            (_a = props.completionProvider) === null || _a === void 0 ? void 0 : _a.settingsChanged.disconnect(refreshCompleterState);
        };
    }, [props.completionProvider]);
    return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_system__WEBPACK_IMPORTED_MODULE_1__["default"], { className: "jp-ai-ChatSettings", sx: {
            '& .MuiAlert-root': {
                marginTop: 2
            }
        } },
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement("h2", { className: "jp-ai-ChatSettings-header" }, "Chat model"),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement("p", null, "Configure the language model used by Jupyternaut in chats."),
        MODEL_ID_HELP,
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_settings_model_id_input__WEBPACK_IMPORTED_MODULE_5__.ModelIdInput, { modality: "chat", label: "Chat model ID", placeholder: "e.g. 'anthropic/claude-3-5-haiku-latest'", onModelIdFetch: modelId => setChatModel(modelId) }),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_system__WEBPACK_IMPORTED_MODULE_1__["default"], { sx: { display: 'none' } },
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement("h2", { className: "jp-ai-ChatSettings-header" },
                "Completion model",
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement(CompleterSettingsButton, { provider: props.completionProvider, openSettings: props.openInlineCompleterSettings, isCompleterEnabled: isCompleterEnabled, hasCompletionModel: !!completionModel })),
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement("p", null, "Configure the language model used to generate inline completions when editing documents in JupyterLab."),
            MODEL_ID_HELP,
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_settings_model_id_input__WEBPACK_IMPORTED_MODULE_5__.ModelIdInput, { modality: "completion", label: "Completion model ID", placeholder: "e.g. 'anthropic/claude-3-5-haiku-latest'", onModelIdFetch: modelId => {
                    setCompletionModel(modelId);
                } })),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement("h2", { className: "jp-ai-ChatSettings-header" }, "Model parameters"),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement("p", null, "Configure additional parameters for the language model."),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_settings_model_parameters_input__WEBPACK_IMPORTED_MODULE_6__.ModelParametersInput, { modelId: chatModel }),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement("h2", { className: "jp-ai-ChatSettings-header" }, "Stream mode"),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement("p", null, "Configure how Jupyternaut processes streaming responses."),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_settings_stream_mode_input__WEBPACK_IMPORTED_MODULE_7__.StreamModeInput, null),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement("h2", { className: "jp-ai-ChatSettings-header" }, "Secrets and API keys"),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_settings_secrets_section__WEBPACK_IMPORTED_MODULE_8__.SecretsSection, null)));
}
function CompleterSettingsButton(props) {
    if (props.hasCompletionModel && !props.isCompleterEnabled) {
        return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_2__.Tooltip, { title: 'A completion model is selected, but ' +
                (props.provider === null
                    ? 'the inline completion plugin is not available. Update to JupyterLab 4.1+ to use inline completions.'
                    : 'inline completions are disabled. Click the icon to open the inline completion settings.') },
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_2__.IconButton, { onClick: props.openSettings },
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_WarningAmber__WEBPACK_IMPORTED_MODULE_4__["default"], null))));
    }
    return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_2__.Tooltip, { title: "Open inline completion settings" },
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_2__.IconButton, { onClick: props.openSettings },
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_Settings__WEBPACK_IMPORTED_MODULE_3__["default"], null))));
}


/***/ }),

/***/ "./lib/components/jl-theme-provider.js":
/*!*********************************************!*\
  !*** ./lib/components/jl-theme-provider.js ***!
  \*********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   JlThemeProvider: () => (/* binding */ JlThemeProvider)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _mui_material_styles__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @mui/material/styles */ "./node_modules/@mui/material/styles/createTheme.js");
/* harmony import */ var _mui_material_styles__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @mui/material/styles */ "./node_modules/@mui/material/styles/ThemeProvider.js");
/* harmony import */ var _theme_provider__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../theme-provider */ "./lib/theme-provider.js");



function JlThemeProvider(props) {
    const [theme, setTheme] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)((0,_mui_material_styles__WEBPACK_IMPORTED_MODULE_1__["default"])());
    (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
        var _a;
        async function setJlTheme() {
            setTheme(await (0,_theme_provider__WEBPACK_IMPORTED_MODULE_3__.getJupyterLabTheme)());
        }
        setJlTheme();
        (_a = props.themeManager) === null || _a === void 0 ? void 0 : _a.themeChanged.connect(setJlTheme);
    }, []);
    return react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material_styles__WEBPACK_IMPORTED_MODULE_2__["default"], { theme: theme }, props.children);
}


/***/ }),

/***/ "./lib/components/message-footer/stop-button.js":
/*!******************************************************!*\
  !*** ./lib/components/message-footer/stop-button.js ***!
  \******************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   StopButton: () => (/* binding */ StopButton)
/* harmony export */ });
/* harmony import */ var _jupyter_chat__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @jupyter/chat */ "webpack/sharing/consume/default/@jupyter/chat/@jupyter/chat");
/* harmony import */ var _jupyter_chat__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_jupyter_chat__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _mui_icons_material_Stop__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @mui/icons-material/Stop */ "./node_modules/@mui/icons-material/Stop.js");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _handler__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../handler */ "./lib/handler.js");




/**
 * The stop button.
 */
function StopButton(props) {
    const { message, model } = props;
    const [visible, setVisible] = (0,react__WEBPACK_IMPORTED_MODULE_2__.useState)(false);
    const tooltip = 'Stop streaming';
    (0,react__WEBPACK_IMPORTED_MODULE_2__.useEffect)(() => {
        var _a, _b;
        const writerChanged = (_, writers) => {
            const w = writers.filter(w => w.messageID === message.id);
            if (w.length > 0) {
                setVisible(true);
            }
            else {
                setVisible(false);
            }
        };
        // Listen only the messages that are from a bot.
        if (message.sender.username !== ((_a = model.user) === null || _a === void 0 ? void 0 : _a.username) &&
            message.sender.bot) {
            (_b = model.writersChanged) === null || _b === void 0 ? void 0 : _b.connect(writerChanged);
            // Check if the message is currently being edited.
            writerChanged(model, model.writers);
        }
        return () => {
            var _a;
            (_a = model.writersChanged) === null || _a === void 0 ? void 0 : _a.disconnect(writerChanged);
        };
    }, [model]);
    const onClick = () => {
        // Post request to the stop streaming handler.
        (0,_handler__WEBPACK_IMPORTED_MODULE_3__.requestAPI)('api/jupyternaut/chats/stop_streaming', {
            method: 'POST',
            body: JSON.stringify({
                message_id: message.id
            }),
            headers: {
                'Content-Type': 'application/json'
            }
        });
    };
    return visible ? (react__WEBPACK_IMPORTED_MODULE_2___default().createElement(_jupyter_chat__WEBPACK_IMPORTED_MODULE_0__.TooltippedButton, { onClick: onClick, tooltip: tooltip, buttonProps: {
            size: 'small',
            variant: 'contained',
            title: tooltip
        }, sx: { display: visible ? 'inline-flex' : 'none' } },
        react__WEBPACK_IMPORTED_MODULE_2___default().createElement(_mui_icons_material_Stop__WEBPACK_IMPORTED_MODULE_1__["default"], null))) : (react__WEBPACK_IMPORTED_MODULE_2___default().createElement((react__WEBPACK_IMPORTED_MODULE_2___default().Fragment), null));
}


/***/ }),

/***/ "./lib/components/mui-extras/async-icon-button.js":
/*!********************************************************!*\
  !*** ./lib/components/mui-extras/async-icon-button.js ***!
  \********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AsyncIconButton: () => (/* binding */ AsyncIconButton)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @mui/material */ "webpack/sharing/consume/default/@mui/material/@mui/material");
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_mui_material__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _contrasting_tooltip__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./contrasting-tooltip */ "./lib/components/mui-extras/contrasting-tooltip.js");



/**
 * A MUI IconButton that indicates whether the click handler is resolving via a
 * circular spinner around the IconButton. Requests user confirmation when
 * `confirm` is set to `true`.
 */
function AsyncIconButton(props) {
    const [loading, setLoading] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
    const [showConfirm, setShowConfirm] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
    async function handleClick() {
        if (props.confirm && !showConfirm) {
            setShowConfirm(true);
            return;
        }
        let thrown = false;
        try {
            const promise = props.onClick();
            if (promise === 'canceled') {
                return;
            }
            setLoading(true);
            await promise;
        }
        catch (e) {
            thrown = true;
            if (e instanceof Error) {
                props.onError(e.toString());
            }
            else {
                // this should never happen.
                // if this happens, it means the thrown value was not of type `Error`.
                console.error(e);
                props.onError('Unknown error occurred. Check the browser console logs.');
            }
        }
        finally {
            setLoading(false);
        }
        if (!thrown) {
            props.onSuccess();
        }
    }
    return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: {
            position: 'relative',
            display: 'inline-block',
            boxSizing: 'content-box'
        } },
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_contrasting_tooltip__WEBPACK_IMPORTED_MODULE_2__.ContrastingTooltip, { title: "Click again to confirm", open: showConfirm, onClose: () => setShowConfirm(false), arrow: true, placement: "top" },
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.IconButton, { disabled: loading, onClick: handleClick, onMouseDown: props.onMouseDown }, props.children)),
        loading && (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.CircularProgress, { size: "100%", sx: {
                position: 'absolute',
                top: 0,
                left: 0
            } }))));
}


/***/ }),

/***/ "./lib/components/mui-extras/contrasting-tooltip.js":
/*!**********************************************************!*\
  !*** ./lib/components/mui-extras/contrasting-tooltip.js ***!
  \**********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ContrastingTooltip: () => (/* binding */ ContrastingTooltip)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @mui/material */ "webpack/sharing/consume/default/@mui/material/@mui/material");
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_mui_material__WEBPACK_IMPORTED_MODULE_1__);


/**
 * A restyled MUI tooltip component that is dark by default to improve contrast
 * against JupyterLab's default light theme. TODO: support dark themes.
 */
const ContrastingTooltip = (0,_mui_material__WEBPACK_IMPORTED_MODULE_1__.styled)(({ className, ...props }) => (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Tooltip, { ...props, arrow: true, classes: { popper: className } })))(({ theme }) => ({
    [`& .${_mui_material__WEBPACK_IMPORTED_MODULE_1__.tooltipClasses.tooltip}`]: {
        backgroundColor: theme.palette.common.black,
        color: theme.palette.common.white,
        boxShadow: theme.shadows[1],
        fontSize: 11
    },
    [`& .${_mui_material__WEBPACK_IMPORTED_MODULE_1__.tooltipClasses.arrow}`]: {
        color: theme.palette.common.black
    }
}));


/***/ }),

/***/ "./lib/components/mui-extras/simple-autocomplete.js":
/*!**********************************************************!*\
  !*** ./lib/components/mui-extras/simple-autocomplete.js ***!
  \**********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SimpleAutocomplete: () => (/* binding */ SimpleAutocomplete)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @mui/material */ "webpack/sharing/consume/default/@mui/material/@mui/material");
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_mui_material__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _mui_material_styles__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @mui/material/styles */ "./node_modules/@mui/material/styles/styled.js");
/* harmony import */ var _mui_icons_material_Clear__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @mui/icons-material/Clear */ "./node_modules/@mui/icons-material/Clear.js");




const StyledPopper = (0,_mui_material_styles__WEBPACK_IMPORTED_MODULE_2__["default"])(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Popper)(({ theme }) => ({
    zIndex: theme.zIndex.modal,
    '& .MuiPaper-root': {
        maxHeight: '200px',
        overflow: 'auto',
        border: `1px solid ${theme.palette.divider}`,
        boxShadow: theme.shadows[8]
    }
}));
function defaultOptionsFilter(options, inputValue, caseSensitive = false) {
    // Do nothing if the input contains <=1 non-whitespace character
    if (inputValue.trim().length <= 1) {
        return options;
    }
    const searchValue = caseSensitive ? inputValue : inputValue.toLowerCase();
    return options.filter(option => {
        const optionLabel = caseSensitive
            ? option.label
            : option.label.toLowerCase();
        return optionLabel.includes(searchValue);
    });
}
function highlightMatches(text, searchValue, caseSensitive = false) {
    // Do nothing if the input contains <=1 non-whitespace character
    if (searchValue.trim().length <= 1) {
        return text;
    }
    const searchText = caseSensitive ? searchValue : searchValue.toLowerCase();
    const targetText = caseSensitive ? text : text.toLowerCase();
    const parts = [];
    let lastIndex = 0;
    let matchIndex = targetText.indexOf(searchText);
    while (matchIndex !== -1) {
        if (matchIndex > lastIndex) {
            parts.push(text.slice(lastIndex, matchIndex));
        }
        parts.push(react__WEBPACK_IMPORTED_MODULE_0___default().createElement("strong", { key: `${matchIndex}-${searchText}` }, text.slice(matchIndex, matchIndex + searchText.length)));
        lastIndex = matchIndex + searchText.length;
        matchIndex = targetText.indexOf(searchText, lastIndex);
    }
    if (lastIndex < text.length) {
        parts.push(text.slice(lastIndex));
    }
    return parts.length > 0 ? react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null, parts) : text;
}
/**
 * A simple `Autocomplete` component with an emphasis on being bug-free and
 * performant. Notes:
 *
 * - By default, options are filtered using case-insensitive substring matching.
 *
 * - Clicking an option sets the value of this component and fires
 * `props.onChange()` if passed. It is treated identically to a user typing the
 * option literally.
 *
 * - Matched substrings will be shown in bold on each option when the
 * `boldMatches` prop is set.
 */
function SimpleAutocomplete(props) {
    var _a, _b, _c, _d;
    const [inputValue, setInputValue] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(props.value || '');
    const [isOpen, setIsOpen] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
    const [focusedIndex, setFocusedIndex] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(-1);
    const textFieldRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
    const inputRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
    // Filter and limit options
    const filteredOptions = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
        var _a;
        const filterFn = props.optionsFilter || defaultOptionsFilter;
        const filtered = filterFn(props.options, inputValue, props.caseSensitive);
        return filtered.slice(0, (_a = props.maxOptions) !== null && _a !== void 0 ? _a : props.options.length);
    }, [
        props.options,
        inputValue,
        props.optionsFilter,
        props.maxOptions,
        props.caseSensitive
    ]);
    // Sync external value changes
    (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
        setInputValue(props.value || '');
    }, [props.value]);
    // Determine if menu should be open
    const shouldShowMenu = isOpen && filteredOptions.length > 0;
    const handleInputChange = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)((event) => {
        const newValue = event.target.value;
        setInputValue(newValue);
        setFocusedIndex(-1);
        if (!isOpen && newValue.trim() !== '') {
            setIsOpen(true);
        }
        if (props.onChange) {
            props.onChange(newValue);
        }
    }, [isOpen, props.onChange]);
    const handleInputFocus = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        setIsOpen(true);
    }, []);
    const handleOptionClick = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)((option) => {
        setInputValue(option.value);
        setIsOpen(false);
        setFocusedIndex(-1);
        if (props.onChange) {
            props.onChange(option.value);
        }
        if (inputRef.current) {
            inputRef.current.blur();
        }
    }, [props.onChange]);
    const handleKeyDown = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)((event) => {
        if (!shouldShowMenu) {
            return;
        }
        switch (event.key) {
            case 'ArrowDown':
                event.preventDefault();
                setFocusedIndex(prev => {
                    return prev < filteredOptions.length - 1 ? prev + 1 : 0;
                });
                break;
            case 'ArrowUp':
                event.preventDefault();
                setFocusedIndex(prev => {
                    return prev > 0 ? prev - 1 : filteredOptions.length - 1;
                });
                break;
            case 'Enter':
                event.preventDefault();
                if (focusedIndex >= 0 && focusedIndex < filteredOptions.length) {
                    handleOptionClick(filteredOptions[focusedIndex]);
                }
                break;
            case 'Escape':
                setIsOpen(false);
                setFocusedIndex(-1);
                break;
        }
    }, [shouldShowMenu, filteredOptions, focusedIndex, handleOptionClick]);
    const handleClickAway = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        setIsOpen(false);
        setFocusedIndex(-1);
    }, []);
    return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.ClickAwayListener, { onClickAway: handleClickAway },
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement("div", { style: { position: 'relative', width: '100%' } },
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.TextField, { ...props.textFieldProps, ref: textFieldRef, inputRef: inputRef, value: inputValue, onChange: handleInputChange, onFocus: handleInputFocus, onKeyDown: handleKeyDown, placeholder: props.placeholder, fullWidth: true, InputProps: {
                    ...(_a = props.textFieldProps) === null || _a === void 0 ? void 0 : _a.InputProps,
                    endAdornment: props.showClearButton && inputValue ? (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.InputAdornment, { position: "end" },
                        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.IconButton, { "aria-label": "clear input", onClick: () => {
                                setInputValue('');
                                if (props.onChange) {
                                    props.onChange('');
                                }
                                if (inputRef.current) {
                                    inputRef.current.focus();
                                }
                            }, edge: "end", size: "small" },
                            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_Clear__WEBPACK_IMPORTED_MODULE_3__["default"], null)))) : ((_c = (_b = props.textFieldProps) === null || _b === void 0 ? void 0 : _b.InputProps) === null || _c === void 0 ? void 0 : _c.endAdornment)
                } }),
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(StyledPopper, { open: shouldShowMenu, anchorEl: textFieldRef.current, placement: "bottom-start", style: { width: (_d = textFieldRef.current) === null || _d === void 0 ? void 0 : _d.offsetWidth } },
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Paper, null, filteredOptions.map((option, index) => {
                    const displayLabel = props.boldMatches
                        ? highlightMatches(option.label, inputValue, props.caseSensitive)
                        : option.label;
                    return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.MenuItem, { key: `${option.value}-${index}`, selected: index === focusedIndex, onClick: () => {
                            handleOptionClick(option);
                        }, sx: {
                            '&.Mui-selected': {
                                backgroundColor: 'action.hover'
                            },
                            '&.Mui-selected:hover': {
                                backgroundColor: 'action.selected'
                            }
                        } }, displayLabel));
                }))))));
}


/***/ }),

/***/ "./lib/components/mui-extras/stacking-alert.js":
/*!*****************************************************!*\
  !*** ./lib/components/mui-extras/stacking-alert.js ***!
  \*****************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   useStackingAlert: () => (/* binding */ useStackingAlert)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @mui/material */ "webpack/sharing/consume/default/@mui/material/@mui/material");
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_mui_material__WEBPACK_IMPORTED_MODULE_1__);


/**
 * Hook that returns a function to trigger an alert, and a corresponding alert
 * JSX element for the consumer to render. The number of successive identical
 * alerts `X` is indicated in the element via the suffix "(X)".
 */
function useStackingAlert() {
    const [type, setType] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null);
    const [msg, setMsg] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
    const [repeatCount, setRepeatCount] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(0);
    const [expand, setExpand] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
    const [exitPromise, setExitPromise] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)();
    const [exitPromiseResolver, setExitPromiseResolver] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)();
    const showAlert = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)((nextType, _nextMsg) => {
        // if the alert is identical to the previous alert, increment the
        // `repeatCount` indicator.
        const nextMsg = _nextMsg.toString();
        if (nextType === type && nextMsg === msg) {
            setRepeatCount(currCount => currCount + 1);
            return;
        }
        if (type === null) {
            // if this alert is being shown for the first time, initialize the
            // exitPromise so we can await it on `clear()`.
            setExitPromise(new Promise(res => {
                setExitPromiseResolver(() => res);
            }));
        }
        setType(nextType);
        setMsg(nextMsg);
        setRepeatCount(0);
        setExpand(true);
    }, [msg, type]);
    const alertJsx = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Collapse, { in: expand, onExited: () => {
            exitPromiseResolver === null || exitPromiseResolver === void 0 ? void 0 : exitPromiseResolver();
            // only clear the alert after the Collapse exits, otherwise the alert
            // disappears without any animation.
            setType(null);
            setMsg('');
            setRepeatCount(0);
        }, timeout: 200 }, type !== null && (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Alert, { severity: type }, msg + (repeatCount ? ` (${repeatCount})` : ''))))), [msg, repeatCount, type, expand, exitPromiseResolver]);
    const clearAlert = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        setExpand(false);
        return exitPromise;
    }, [expand, exitPromise]);
    return {
        show: showAlert,
        jsx: alertJsx,
        clear: clearAlert
    };
}


/***/ }),

/***/ "./lib/components/settings/model-id-input.js":
/*!***************************************************!*\
  !*** ./lib/components/settings/model-id-input.js ***!
  \***************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ModelIdInput: () => (/* binding */ ModelIdInput)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @mui/material */ "webpack/sharing/consume/default/@mui/material/@mui/material");
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_mui_material__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _handler__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../handler */ "./lib/handler.js");
/* harmony import */ var _mui_extras_stacking_alert__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../mui-extras/stacking-alert */ "./lib/components/mui-extras/stacking-alert.js");
/* harmony import */ var _mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @mui/icons-material/Save */ "./node_modules/@mui/icons-material/Save.js");
/* harmony import */ var _mui_extras_simple_autocomplete__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../mui-extras/simple-autocomplete */ "./lib/components/mui-extras/simple-autocomplete.js");






/**
 * A model ID input.
 */
function ModelIdInput(props) {
    const [models, setModels] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
    const [loading, setLoading] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true);
    const [updating, setUpdating] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
    const [input, setInput] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
    const alert = (0,_mui_extras_stacking_alert__WEBPACK_IMPORTED_MODULE_3__.useStackingAlert)();
    /**
     * Effect: Fetch list of models and current model on initial render, based on
     * the modality.
     */
    (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
        async function loadData() {
            var _a;
            try {
                let modelsResponse;
                let currModelResponse;
                if (props.modality === 'chat') {
                    [modelsResponse, currModelResponse] = await Promise.all([
                        _handler__WEBPACK_IMPORTED_MODULE_2__.AiService.listChatModels(),
                        _handler__WEBPACK_IMPORTED_MODULE_2__.AiService.getChatModel()
                    ]);
                }
                else if (props.modality === 'completion') {
                    [modelsResponse, currModelResponse] = await Promise.all([
                        _handler__WEBPACK_IMPORTED_MODULE_2__.AiService.listChatModels(),
                        _handler__WEBPACK_IMPORTED_MODULE_2__.AiService.getCompletionModel()
                    ]);
                }
                else {
                    throw new Error(`Unrecognized model modality '${props.modality}'.`);
                }
                setModels(modelsResponse);
                setInput(currModelResponse !== null && currModelResponse !== void 0 ? currModelResponse : '');
                // Call the callback with initial=true when first loading
                (_a = props.onModelIdFetch) === null || _a === void 0 ? void 0 : _a.call(props, currModelResponse, true);
            }
            catch (error) {
                console.error('Failed to load chat models:', error);
                setModels([]);
            }
            finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);
    const handleUpdateChatModel = async () => {
        var _a;
        setUpdating(true);
        try {
            // perform correct REST API call based on model modality
            const newModelId = input.trim() || null;
            if (props.modality === 'chat') {
                await _handler__WEBPACK_IMPORTED_MODULE_2__.AiService.updateChatModel(newModelId);
            }
            else if (props.modality === 'completion') {
                await _handler__WEBPACK_IMPORTED_MODULE_2__.AiService.updateCompletionModel(newModelId);
            }
            else {
                throw new Error(`Unrecognized model modality '${props.modality}'.`);
            }
            // run parent callback
            (_a = props.onModelIdFetch) === null || _a === void 0 ? void 0 : _a.call(props, newModelId, false);
            // show success alert
            // TODO: maybe just use the JL Notifications API
            alert.show('success', newModelId
                ? `Successfully updated ${props.modality} model to '${input.trim()}'.`
                : `Successfully cleared ${props.modality} model.`);
        }
        catch (error) {
            console.error(`Failed to update ${props.modality} model:`, error);
            const msg = error instanceof Error ? error.message : 'An unknown error occurred';
            alert.show('error', `Failed to update ${props.modality} model: ${msg}`);
        }
        finally {
            setUpdating(false);
        }
    };
    const modelsAsOptions = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
        return models.map(m => ({ label: m, value: m }));
    }, [models]);
    return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: { display: 'flex', flexDirection: 'column', gap: 2 } },
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_extras_simple_autocomplete__WEBPACK_IMPORTED_MODULE_5__.SimpleAutocomplete, { options: modelsAsOptions, value: input, onChange: setInput, placeholder: props.placeholder, boldMatches: true, showClearButton: true }),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Button, { variant: "contained", onClick: handleUpdateChatModel, disabled: loading || updating, sx: { alignSelf: 'center' }, startIcon: react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_4__["default"], null) }, updating
            ? `Updating ${props.modality} model...`
            : `Update ${props.modality} model`),
        alert.jsx));
}


/***/ }),

/***/ "./lib/components/settings/model-parameters-input.js":
/*!***********************************************************!*\
  !*** ./lib/components/settings/model-parameters-input.js ***!
  \***********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ModelParametersInput: () => (/* binding */ ModelParametersInput)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @mui/material */ "webpack/sharing/consume/default/@mui/material/@mui/material");
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_mui_material__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _mui_icons_material_Delete__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @mui/icons-material/Delete */ "./node_modules/@mui/icons-material/Delete.js");
/* harmony import */ var _mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @mui/icons-material/Save */ "./node_modules/@mui/icons-material/Save.js");
/* harmony import */ var _handler__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../handler */ "./lib/handler.js");
/* harmony import */ var _mui_extras_stacking_alert__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../mui-extras/stacking-alert */ "./lib/components/mui-extras/stacking-alert.js");






const PARAMETER_TYPES = [
    'string',
    'integer',
    'number',
    'boolean',
    'array',
    'object'
];
function ModelParametersInput(props) {
    const [availableParameters, setAvailableParameters] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null);
    const [parameters, setParameters] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
    const [validationError, setValidationError] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
    const [isLoading, setIsLoading] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
    const alert = (0,_mui_extras_stacking_alert__WEBPACK_IMPORTED_MODULE_5__.useStackingAlert)();
    const argumentValueRefs = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)({});
    const inferParameterType = (value) => {
        if (typeof value === 'boolean') {
            return 'boolean';
        }
        if (typeof value === 'number') {
            return Number.isInteger(value) ? 'integer' : 'number';
        }
        if (Array.isArray(value)) {
            return 'array';
        }
        if (typeof value === 'object' && value !== null) {
            return 'object';
        }
        return 'string';
    };
    const convertConfigToParameters = (savedParams, parameterSchemas) => {
        return Object.entries(savedParams).map(([name, value]) => {
            const schema = parameterSchemas === null || parameterSchemas === void 0 ? void 0 : parameterSchemas[name];
            const inferredType = (schema === null || schema === void 0 ? void 0 : schema.type) || inferParameterType(value);
            return {
                name,
                type: inferredType,
                value: String(value),
                isStatic: true
            };
        });
    };
    (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
        async function fetchParametersAndConfig() {
            if (!props.modelId) {
                setAvailableParameters(null);
                setParameters([]);
                return;
            }
            setIsLoading(true);
            try {
                // Fetch both parameter schemas and existing config in parallel
                const [paramResponse, configResponse] = await Promise.all([
                    _handler__WEBPACK_IMPORTED_MODULE_4__.AiService.getModelParameters(props.modelId),
                    _handler__WEBPACK_IMPORTED_MODULE_4__.AiService.getConfig()
                ]);
                setAvailableParameters(paramResponse);
                const savedParams = configResponse.fields[props.modelId] || {};
                const existingParams = convertConfigToParameters(savedParams, paramResponse.parameters);
                setParameters(existingParams);
            }
            catch (error) {
                console.error('Failed to fetch parameters:', error);
                setAvailableParameters(null);
                alert.show('error', `Failed to fetch parameters for model '${props.modelId}'. You can still add custom parameters manually.`);
            }
            finally {
                setIsLoading(false);
            }
        }
        fetchParametersAndConfig();
    }, [props.modelId]);
    const handleAddParameter = () => {
        const newParameter = {
            name: '',
            type: '',
            value: '',
            isStatic: false
        };
        setParameters([...parameters, newParameter]);
        setValidationError('');
    };
    const handleParameterChange = (index, field, value) => {
        setParameters(prev => prev.map((param, i) => i === index
            ? {
                ...param,
                [field]: value,
                // Only mark as non-static if it wasn't already static
                isStatic: param.isStatic && field !== 'value' ? param.isStatic : false
            }
            : param));
        setValidationError('');
        // Auto-focus on the argument value input when type is selected
        if (field === 'type' && value) {
            setTimeout(() => {
                var _a;
                (_a = argumentValueRefs.current[index]) === null || _a === void 0 ? void 0 : _a.focus();
            }, 0);
        }
    };
    // Handle parameter name selection from dropdown
    const handleParameterNameSelect = (index, paramName) => {
        var _a;
        if (!paramName) {
            return;
        }
        const paramSchema = (_a = availableParameters === null || availableParameters === void 0 ? void 0 : availableParameters.parameters) === null || _a === void 0 ? void 0 : _a[paramName];
        setParameters(prev => prev.map((param, i) => i === index
            ? {
                ...param,
                name: paramName,
                type: (paramSchema === null || paramSchema === void 0 ? void 0 : paramSchema.type) || param.type,
                isStatic: false
            }
            : param));
        setValidationError('');
    };
    const handleDeleteParameter = (index) => {
        setParameters(prev => prev.filter((_, i) => i !== index));
        setValidationError('');
    };
    const handleSaveParameters = async () => {
        // Validation: Check if any parameter has a value but missing name or type (only for custom parameters)
        const invalidParams = parameters.filter(param => param.value.trim() !== '' &&
            !param.isStatic &&
            (param.name.trim() === '' || param.type.trim() === ''));
        if (invalidParams.length > 0) {
            setValidationError('Parameter value specified but name or type is missing');
            return;
        }
        if (!props.modelId) {
            setValidationError('No model selected');
            return;
        }
        // Check for empty parameter values
        const emptyParams = parameters.filter(param => param.value.trim() === '');
        if (emptyParams.length > 0) {
            alert.show('error', 'All parameters must have argument values. Use the delete button to remove unwanted parameters.');
            return;
        }
        // Validation: Check boolean values
        const hasBooleanError = parameters.some(param => {
            if (param.type.toLowerCase() === 'boolean') {
                const value = param.value.toLowerCase().trim();
                return value !== 'true' && value !== 'false';
            }
            return false;
        });
        if (hasBooleanError) {
            setValidationError('Boolean parameters must have value "true" or "false"');
            return;
        }
        // Creates JSON object of parameters with type and value structure
        const paramsObject = parameters.reduce((acc, param) => {
            acc[param.name] = {
                value: param.value,
                type: param.type
            };
            return acc;
        }, {});
        try {
            await _handler__WEBPACK_IMPORTED_MODULE_4__.AiService.saveModelParameters(props.modelId, paramsObject);
            setValidationError('');
            // Show success alert
            alert.show('success', `Successfully saved parameters for model '${props.modelId}'.`);
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : 'An unknown error occurred';
            // Show error alert
            alert.show('error', `Failed to save model parameters: ${msg}`);
            setValidationError('Failed to save parameters. Please try again.');
        }
    };
    const showSaveButton = parameters.length > 0;
    const getParameterOptions = (excludeParamName) => {
        const apiParamNames = (availableParameters === null || availableParameters === void 0 ? void 0 : availableParameters.parameters)
            ? Object.keys(availableParameters.parameters)
            : [];
        // Filters out parameters that are already selected by other rows
        const usedParamNames = parameters
            .filter(param => param.name !== excludeParamName && param.name.trim() !== '')
            .map(param => param.name);
        return apiParamNames.filter(name => !usedParamNames.includes(name));
    };
    if (isLoading) {
        return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: { display: 'flex', justifyContent: 'center', p: 3 } }, "Loading parameters..."));
    }
    return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, null,
        parameters.map((param, index) => (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { key: index, sx: {
                display: 'flex',
                gap: 2,
                mb: 2,
                alignItems: 'center'
            } },
            param.isStatic ? (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.TextField, { label: "Parameter name", value: param.name, size: "small", sx: { flex: 1 }, disabled: true, InputProps: {
                    readOnly: true
                } })) : (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Autocomplete, { options: getParameterOptions(param.name), value: param.name || null, onChange: (_, newValue) => {
                    handleParameterNameSelect(index, newValue);
                }, freeSolo: true, size: "small", sx: { flex: 1 }, renderInput: params => (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.TextField, { ...params, label: "Parameter name", placeholder: "Select or type parameter name" })), getOptionLabel: option => {
                    if (typeof option === 'string') {
                        return option;
                    }
                    return '';
                }, renderOption: (props, option) => {
                    var _a;
                    const schema = (_a = availableParameters === null || availableParameters === void 0 ? void 0 : availableParameters.parameters) === null || _a === void 0 ? void 0 : _a[option];
                    return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { component: "li", ...props, title: schema === null || schema === void 0 ? void 0 : schema.description },
                        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, null,
                            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: { fontWeight: 'medium' } }, option),
                            schema && (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: { fontSize: '0.75rem', color: 'text.secondary' } },
                                schema.type,
                                ' ',
                                schema.description &&
                                    `- ${schema.description.slice(0, 50)}${schema.description.length > 50 ? '...' : ''}`)))));
                } })),
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.FormControl, { size: "small", sx: { flex: 1 }, disabled: param.isStatic },
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.InputLabel, null, "Parameter type"),
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Select, { value: param.type, label: "Parameter type", onChange: e => handleParameterChange(index, 'type', e.target.value), disabled: param.isStatic }, PARAMETER_TYPES.map(type => (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.MenuItem, { key: type, value: type }, type))))),
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.TextField, { label: "Argument value", placeholder: "e.g. 0.7, https://localhost:8989", value: param.value, onChange: e => handleParameterChange(index, 'value', e.target.value), size: "small", sx: { flex: 1 }, inputRef: el => {
                    argumentValueRefs.current[index] = el;
                } }),
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.IconButton, { onClick: () => handleDeleteParameter(index), color: "error", size: "small", sx: { ml: 1 } },
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_Delete__WEBPACK_IMPORTED_MODULE_2__["default"], null))))),
        validationError && (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Alert, { severity: "error", sx: { mb: 2 } }, validationError)),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Button, { variant: "outlined", onClick: handleAddParameter, sx: { m: 3 } }, "Add a custom model parameter"),
        showSaveButton && (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Button, { variant: "contained", onClick: handleSaveParameters, sx: { alignSelf: 'center' }, startIcon: react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_3__["default"], null) }, "Save Model Parameters")),
        alert.jsx));
}


/***/ }),

/***/ "./lib/components/settings/secrets-input.js":
/*!**************************************************!*\
  !*** ./lib/components/settings/secrets-input.js ***!
  \**************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   EditableSecret: () => (/* binding */ EditableSecret),
/* harmony export */   NewSecretInput: () => (/* binding */ NewSecretInput),
/* harmony export */   SecretsInput: () => (/* binding */ SecretsInput)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @mui/material */ "webpack/sharing/consume/default/@mui/material/@mui/material");
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_mui_material__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _mui_icons_material_Edit__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @mui/icons-material/Edit */ "./node_modules/@mui/icons-material/Edit.js");
/* harmony import */ var _mui_icons_material_DeleteOutline__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @mui/icons-material/DeleteOutline */ "./node_modules/@mui/icons-material/DeleteOutline.js");
/* harmony import */ var _mui_icons_material_Cancel__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @mui/icons-material/Cancel */ "./node_modules/@mui/icons-material/Cancel.js");
/* harmony import */ var _mui_icons_material_Check__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @mui/icons-material/Check */ "./node_modules/@mui/icons-material/Check.js");
/* harmony import */ var _mui_icons_material_Visibility__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @mui/icons-material/Visibility */ "./node_modules/@mui/icons-material/Visibility.js");
/* harmony import */ var _mui_icons_material_VisibilityOff__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @mui/icons-material/VisibilityOff */ "./node_modules/@mui/icons-material/VisibilityOff.js");
/* harmony import */ var _mui_icons_material_Add__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @mui/icons-material/Add */ "./node_modules/@mui/icons-material/Add.js");
/* harmony import */ var _mui_extras_async_icon_button__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../mui-extras/async-icon-button */ "./lib/components/mui-extras/async-icon-button.js");
/* harmony import */ var _handler__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../../handler */ "./lib/handler.js");
/* harmony import */ var _mui_extras_stacking_alert__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ../mui-extras/stacking-alert */ "./lib/components/mui-extras/stacking-alert.js");












/**
 * Component that renders a list of editable secrets. Each secret is
 * rendered by a unique `EditableSecret` component.
 */
function SecretsInput(props) {
    const alert = (0,_mui_extras_stacking_alert__WEBPACK_IMPORTED_MODULE_11__.useStackingAlert)();
    const [isAddingSecret, setIsAddingSecret] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
    if (!props.editableSecrets) {
        return null;
    }
    const onAddSecretClick = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        setIsAddingSecret(true);
    }, []);
    const onAddSecretCancel = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        setIsAddingSecret(false);
    }, []);
    const onAddSecretSuccess = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        setIsAddingSecret(false);
        alert.show('success', 'Secret added successfully.');
        props.reloadSecrets();
    }, [alert, props.reloadSecrets]);
    const onAddSecretError = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)((emsg) => {
        alert.show('error', emsg);
    }, [alert]);
    return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, null,
        props.editableSecrets.length > 0 ? (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: {
                '& > .MuiBox-root:not(:first-child)': {
                    marginTop: -2
                }
            } }, props.editableSecrets.map(secret => (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(EditableSecret, { key: secret, alert: alert, secret: secret, reloadSecrets: props.reloadSecrets }))))) : (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: {
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 4,
                textAlign: 'center',
                color: 'text.secondary',
                backgroundColor: 'action.hover',
                borderRadius: 1,
                marginBottom: 2
            } },
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Typography, { variant: "h6", sx: { marginBottom: 1, fontWeight: 500 } }, "No secrets configured"),
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Typography, { variant: "body2", sx: { maxWidth: 400, opacity: 0.8 } }, "Click \"Add secret\" to add an API key and start using Jupyternaut with your preferred model provider."))),
        isAddingSecret ? (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(NewSecretInput, { alert: alert, onCancel: onAddSecretCancel, onSuccess: onAddSecretSuccess, onError: onAddSecretError })) : (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Button, { startIcon: react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_Add__WEBPACK_IMPORTED_MODULE_8__["default"], null), onClick: onAddSecretClick, sx: {
                color: 'primary.main',
                backgroundColor: 'transparent',
                border: 'none',
                padding: 0,
                fontSize: 'inherit',
                textTransform: 'none',
                '&:hover': {
                    backgroundColor: 'transparent',
                    textDecoration: 'underline'
                }
            } }, "Add secret")),
        alert.jsx));
}
/**
 * Component that renders a single editable secret specified by `props.apiKey`.
 * Includes actions for editing and deleting the secret.
 */
function EditableSecret(props) {
    const [input, setInput] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
    const [inputVisible, setInputVisible] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
    const [error, setError] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
    const [editable, setEditable] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
    const inputRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
    /**
     * Effect: Select the input after `editable` is set to `true` and clear the
     * input after `editable` is set to `false`.
     */
    (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
        var _a;
        if (editable) {
            (_a = inputRef.current) === null || _a === void 0 ? void 0 : _a.focus();
        }
        else {
            setInput('');
            setInputVisible(false);
            setError(false);
        }
    }, [editable]);
    const onEditIntent = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        setEditable(true);
    }, []);
    const onDelete = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        return _handler__WEBPACK_IMPORTED_MODULE_10__.AiService.deleteSecret(props.secret);
    }, []);
    const toggleInputVisibility = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        setInputVisible(visible => !visible);
    }, []);
    const onEditCancel = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        setEditable(false);
    }, []);
    const onEditSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        var _a;
        // If input is empty, defocus the input to show a validation error and
        // return early.
        if (input.length === 0) {
            (_a = inputRef.current) === null || _a === void 0 ? void 0 : _a.blur();
            return 'canceled';
        }
        // Otherwise dispatch the request to the backend.
        return _handler__WEBPACK_IMPORTED_MODULE_10__.AiService.updateSecrets({
            [props.secret]: input
        });
    }, [input]);
    const onEditError = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)((emsg) => {
        props.alert.show('error', emsg);
    }, [props.alert]);
    const validateInput = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        if (!editable) {
            return;
        }
        setError(!input);
    }, [editable, input]);
    const onEditSuccess = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        setEditable(false);
        props.alert.show('success', 'API key updated successfully.');
        props.reloadSecrets();
    }, [props.alert, props.reloadSecrets]);
    const onDeleteSuccess = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        props.alert.show('success', 'API key deleted successfully.');
        props.reloadSecrets();
    }, [props.alert, props.reloadSecrets]);
    return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: {
            display: 'flex',
            alignItems: 'flex-start'
        } },
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.TextField
        // core props
        , { 
            // core props
            value: input, onChange: e => setInput(e.target.value), disabled: !editable, inputRef: inputRef, 
            // validation props
            onBlur: validateInput, error: error, helperText: 'Secret value must not be empty', placeholder: "Secret value", FormHelperTextProps: {
                sx: {
                    visibility: error ? 'unset' : 'hidden',
                    margin: 0,
                    whiteSpace: 'nowrap'
                }
            }, 
            // style props
            size: "small", variant: "standard", type: inputVisible ? 'text' : 'password', label: react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Typography, null,
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement("pre", { style: { margin: 0 } }, props.secret)), InputProps: {
                endAdornment: editable && (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.InputAdornment, { position: "end" },
                    react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.IconButton, { onClick: toggleInputVisibility, edge: "end", onMouseDown: e => e.preventDefault() }, inputVisible ? react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_VisibilityOff__WEBPACK_IMPORTED_MODULE_7__["default"], null) : react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_Visibility__WEBPACK_IMPORTED_MODULE_6__["default"], null))))
            }, sx: {
                flexGrow: 1,
                margin: 0,
                '& .MuiInputBase-input': {
                    padding: 0,
                    paddingBottom: 1
                }
            } }),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: { marginTop: '11px', marginLeft: 2, whiteSpace: 'nowrap' } }, editable ? (
        // If this secret is being edited, show the "cancel edit" and "apply
        // edit" buttons.
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null,
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.IconButton, { onClick: onEditCancel, onMouseDown: e => e.preventDefault() },
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_Cancel__WEBPACK_IMPORTED_MODULE_4__["default"], null)),
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_extras_async_icon_button__WEBPACK_IMPORTED_MODULE_9__.AsyncIconButton, { onClick: onEditSubmit, onError: onEditError, onSuccess: onEditSuccess, onMouseDown: e => e.preventDefault(), confirm: false },
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_Check__WEBPACK_IMPORTED_MODULE_5__["default"], { color: "success" })))) : (
        // Otherwise, show the "edit secret" and "delete secret" buttons.
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement((react__WEBPACK_IMPORTED_MODULE_0___default().Fragment), null,
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.IconButton, { onClick: onEditIntent },
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_Edit__WEBPACK_IMPORTED_MODULE_2__["default"], null)),
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_extras_async_icon_button__WEBPACK_IMPORTED_MODULE_9__.AsyncIconButton, { onClick: onDelete, onError: onEditError, onSuccess: onDeleteSuccess, confirm: true },
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_DeleteOutline__WEBPACK_IMPORTED_MODULE_3__["default"], { color: "error" })))))));
}
function NewSecretInput(props) {
    const [secretName, setSecretName] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
    const [secretValue, setSecretValue] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
    const [secretValueVisible, setSecretValueVisible] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
    const [nameError, setNameError] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
    const [valueError, setValueError] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
    const nameInputRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
    const valueInputRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)();
    (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
        var _a;
        (_a = nameInputRef.current) === null || _a === void 0 ? void 0 : _a.focus();
    }, []);
    const toggleSecretValueVisibility = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        setSecretValueVisible(visible => !visible);
    }, []);
    const validateInputs = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        const nameEmpty = !secretName.trim();
        const valueEmpty = !secretValue.trim();
        setNameError(nameEmpty);
        setValueError(valueEmpty);
        return !nameEmpty && !valueEmpty;
    }, [secretName, secretValue]);
    const onSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
        if (!validateInputs()) {
            return 'canceled';
        }
        return _handler__WEBPACK_IMPORTED_MODULE_10__.AiService.updateSecrets({
            [secretName.trim()]: secretValue.trim()
        });
    }, [secretName, secretValue, validateInputs]);
    return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: {
            display: 'flex',
            alignItems: 'flex-start',
            gap: 2,
            marginTop: 2
        } },
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.TextField, { value: secretName, onChange: e => setSecretName(e.target.value), inputRef: nameInputRef, error: nameError, helperText: 'Secret name must not be empty', placeholder: "Secret name", FormHelperTextProps: {
                sx: {
                    visibility: nameError ? 'unset' : 'hidden',
                    margin: 0,
                    whiteSpace: 'nowrap'
                }
            }, size: "small", variant: "standard", label: "Secret name", onBlur: () => !secretName.trim() && setNameError(true), sx: {
                flexGrow: 1,
                margin: 0,
                '& .MuiInputBase-input': {
                    padding: 0,
                    paddingBottom: 1
                }
            } }),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.TextField, { value: secretValue, onChange: e => setSecretValue(e.target.value), inputRef: valueInputRef, error: valueError, helperText: 'Secret value must not be empty', placeholder: "Secret value", FormHelperTextProps: {
                sx: {
                    visibility: valueError ? 'unset' : 'hidden',
                    margin: 0,
                    whiteSpace: 'nowrap'
                }
            }, size: "small", variant: "standard", type: secretValueVisible ? 'text' : 'password', label: "Secret value", onBlur: () => !secretValue.trim() && setValueError(true), InputProps: {
                endAdornment: (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.InputAdornment, { position: "end" },
                    react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.IconButton, { onClick: toggleSecretValueVisibility, edge: "end", onMouseDown: e => e.preventDefault() }, secretValueVisible ? react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_VisibilityOff__WEBPACK_IMPORTED_MODULE_7__["default"], null) : react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_Visibility__WEBPACK_IMPORTED_MODULE_6__["default"], null))))
            }, sx: {
                flexGrow: 1,
                margin: 0,
                '& .MuiInputBase-input': {
                    padding: 0,
                    paddingBottom: 1
                }
            } }),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: { marginTop: '11px', whiteSpace: 'nowrap' } },
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.IconButton, { onClick: props.onCancel, onMouseDown: e => e.preventDefault() },
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_Cancel__WEBPACK_IMPORTED_MODULE_4__["default"], null)),
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_extras_async_icon_button__WEBPACK_IMPORTED_MODULE_9__.AsyncIconButton, { onClick: onSubmit, onError: props.onError, onSuccess: props.onSuccess, onMouseDown: e => e.preventDefault(), confirm: false },
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_Check__WEBPACK_IMPORTED_MODULE_5__["default"], { color: "success" })))));
}


/***/ }),

/***/ "./lib/components/settings/secrets-list.js":
/*!*************************************************!*\
  !*** ./lib/components/settings/secrets-list.js ***!
  \*************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SecretsList: () => (/* binding */ SecretsList)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @mui/material */ "webpack/sharing/consume/default/@mui/material/@mui/material");
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_mui_material__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _mui_icons_material_Lock__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @mui/icons-material/Lock */ "./node_modules/@mui/icons-material/Lock.js");



/**
 * Component that renders a list of secrets. This should be used to render the
 * "static secrets" set by the traitlets configuration / environment variables
 * passed directly to the `jupyter-lab` process.
 *
 * Editable secrets should be rendered using the `<SecretsInput />` component.
 */
function SecretsList(props) {
    if (!props.secrets || props.secrets.length === 0) {
        return null;
    }
    return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.List, { sx: { padding: 0 } }, props.secrets.map((secret, index) => (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.ListItem, { key: secret, sx: {
            borderBottom: index < props.secrets.length - 1 ? '1px solid' : 'none',
            borderBottomColor: 'divider',
            paddingY: 1.5,
            paddingX: 2,
            '&:hover': {
                backgroundColor: 'action.hover'
            }
        } },
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.ListItemIcon, { sx: { minWidth: 36 } },
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_Lock__WEBPACK_IMPORTED_MODULE_2__["default"], { fontSize: "small" })),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.ListItemText, { primary: react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: { display: 'flex', alignItems: 'center', gap: 1 } },
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Typography, { variant: "body1", component: "code", sx: {
                        fontFamily: 'monospace',
                        fontSize: '0.875rem',
                        fontWeight: 500,
                        opacity: 0.618
                    } }, secret)) }))))));
}


/***/ }),

/***/ "./lib/components/settings/secrets-section.js":
/*!****************************************************!*\
  !*** ./lib/components/settings/secrets-section.js ***!
  \****************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SecretsSection: () => (/* binding */ SecretsSection)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @mui/material */ "webpack/sharing/consume/default/@mui/material/@mui/material");
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_mui_material__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _handler__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../handler */ "./lib/handler.js");
/* harmony import */ var _mui_extras_stacking_alert__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../mui-extras/stacking-alert */ "./lib/components/mui-extras/stacking-alert.js");
/* harmony import */ var _secrets_input__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./secrets-input */ "./lib/components/settings/secrets-input.js");
/* harmony import */ var _secrets_list__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./secrets-list */ "./lib/components/settings/secrets-list.js");






/**
 * Renders the "Secrets" section in the Jupyter AI settings.
 *
 * - Editable secrets (stored in `.env` by default) are rendered by the
 * `<SecretsInput />` component.
 *
 * - Static secrets are rendered by the `<SecretsList />` component.
 */
function SecretsSection() {
    const [editableSecrets, setEditableSecrets] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
    const [staticSecrets, setStaticSecrets] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
    const [loading, setLoading] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true);
    const [error, setError] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
    const errorAlert = (0,_mui_extras_stacking_alert__WEBPACK_IMPORTED_MODULE_3__.useStackingAlert)();
    /**
     * Function that loads secrets from the Secrets REST API, setting the
     * `loading` state accordingly.
     */
    const loadSecrets = async () => {
        try {
            setLoading(true);
            const secrets = await _handler__WEBPACK_IMPORTED_MODULE_2__.AiService.listSecrets();
            setEditableSecrets(secrets.editable_secrets);
            setStaticSecrets(secrets.static_secrets);
            setError(false);
        }
        catch (error) {
            setError(true);
            errorAlert.show('error', error);
        }
        finally {
            setLoading(false);
        }
    };
    /**
     * Function that is like `loadSecrets`, but does not affect the `loading`
     * state. This prevents the child components from being remounted.
     */
    const reloadSecrets = async () => {
        try {
            const secrets = await _handler__WEBPACK_IMPORTED_MODULE_2__.AiService.listSecrets();
            setEditableSecrets(secrets.editable_secrets);
            setStaticSecrets(secrets.static_secrets);
            setError(false);
        }
        catch (error) {
            setError(true);
            errorAlert.show('error', error);
        }
    };
    /**
     * Effect: Fetch the secrets via the Secrets REST API on initial render.
     */
    (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
        loadSecrets();
    }, []);
    if (loading) {
        return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: { display: 'flex', justifyContent: 'center', padding: 2 } },
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.CircularProgress, { size: 24 })));
    }
    if (error) {
        return react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, null, errorAlert.jsx);
    }
    return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, null,
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement("p", null,
            "This section shows the secrets set in the ",
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement("code", null, ".env"),
            " file at the workspace root. For most chat models, an API key secret in",
            ' ',
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement("code", null, ".env"),
            " is required for Jupyternaut to reply in the chat. See the",
            ' ',
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Link, { href: "https://docs.litellm.ai/docs/providers", target: "_blank", rel: "noopener noreferrer" }, "documentation"),
            ' ',
            "for information on which API key is required for your model provider."),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement("p", null,
            "Click \"Add secret\" to add a secret to the ",
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement("code", null, ".env"),
            " file. Secrets can also be updated by editing the ",
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement("code", null, ".env"),
            " file directly in JupyterLab."),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_secrets_input__WEBPACK_IMPORTED_MODULE_4__.SecretsInput, { editableSecrets: editableSecrets, reloadSecrets: reloadSecrets }),
        staticSecrets.length ? (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Alert, { severity: "info" },
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement("p", { style: { marginTop: 0 } }, "The secrets below are set by the environment variables and the traitlets configuration passed to the server process. These secrets can only be changed either upon restarting the server or by contacting your server administrator."),
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_secrets_list__WEBPACK_IMPORTED_MODULE_5__.SecretsList, { secrets: staticSecrets }))) : null));
}


/***/ }),

/***/ "./lib/components/settings/stream-mode-input.js":
/*!******************************************************!*\
  !*** ./lib/components/settings/stream-mode-input.js ***!
  \******************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   StreamModeInput: () => (/* binding */ StreamModeInput)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @mui/material */ "webpack/sharing/consume/default/@mui/material/@mui/material");
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_mui_material__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @mui/icons-material/Save */ "./node_modules/@mui/icons-material/Save.js");
/* harmony import */ var _handler__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../handler */ "./lib/handler.js");
/* harmony import */ var _mui_extras_stacking_alert__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../mui-extras/stacking-alert */ "./lib/components/mui-extras/stacking-alert.js");





const STREAM_MODE_OPTIONS = [
    { value: 'messages', label: 'Messages (实时流式)', description: '实时流式返回每个token，适合需要立即反馈的场景' },
    { value: 'updates', label: 'Updates (批量处理)', description: '按节点完成批量返回结果，更容易控制和调试' }
];
function StreamModeInput() {
    const [currentMode, setCurrentMode] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('messages');
    const [updating, setUpdating] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
    const alert = (0,_mui_extras_stacking_alert__WEBPACK_IMPORTED_MODULE_4__.useStackingAlert)();
    (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
        // 获取当前配置
        _handler__WEBPACK_IMPORTED_MODULE_3__.AiService.getConfig()
            .then((config) => {
            setCurrentMode(config.stream_mode);
        })
            .catch((error) => {
            console.error('Failed to load stream mode config:', error);
        });
    }, []);
    const handleUpdateStreamMode = async () => {
        var _a;
        setUpdating(true);
        try {
            await _handler__WEBPACK_IMPORTED_MODULE_3__.AiService.updateConfig({
                stream_mode: currentMode
            });
            alert.show('success', `流模式已更新为: ${(_a = STREAM_MODE_OPTIONS.find(opt => opt.value === currentMode)) === null || _a === void 0 ? void 0 : _a.label}`);
        }
        catch (error) {
            console.error('Failed to update stream mode:', error);
            const msg = error instanceof Error ? error.message : '未知错误';
            alert.show('error', `更新流模式失败: ${msg}`);
        }
        finally {
            setUpdating(false);
        }
    };
    return (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: { display: 'flex', flexDirection: 'column', gap: 2 } },
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.FormControl, { fullWidth: true },
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.InputLabel, { id: "stream-mode-label" }, "\u6D41\u6A21\u5F0F"),
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Select, { labelId: "stream-mode-label", value: currentMode, label: "\u6D41\u6A21\u5F0F", onChange: (e) => setCurrentMode(e.target.value) }, STREAM_MODE_OPTIONS.map(option => (react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.MenuItem, { key: option.value, value: option.value },
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, null,
                    react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: { fontWeight: 'bold' } }, option.label),
                    react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Box, { sx: { fontSize: '0.875rem', color: 'text.secondary', mt: 0.5 } }, option.description))))))),
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_1__.Button, { variant: "contained", onClick: handleUpdateStreamMode, disabled: updating, startIcon: react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_icons_material_Save__WEBPACK_IMPORTED_MODULE_2__["default"], null), sx: { alignSelf: 'center' } }, updating ? '更新中...' : '更新流模式'),
        alert.jsx));
}


/***/ }),

/***/ "./lib/components/statusbar-item.js":
/*!******************************************!*\
  !*** ./lib/components/statusbar-item.js ***!
  \******************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   JaiStatusItem: () => (/* binding */ JaiStatusItem)
/* harmony export */ });
/* harmony import */ var _jupyterlab_statusbar__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @jupyterlab/statusbar */ "webpack/sharing/consume/default/@jupyterlab/statusbar");
/* harmony import */ var _jupyterlab_statusbar__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_jupyterlab_statusbar__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @jupyterlab/ui-components */ "webpack/sharing/consume/default/@jupyterlab/ui-components");
/* harmony import */ var _jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _icons__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../icons */ "./lib/icons/icons.js");





/**
 * The Jupyter AI status item, shown in the status bar on the bottom right by
 * default.
 */
class JaiStatusItem extends _jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_2__.VDomRenderer {
    constructor(options) {
        super(new _jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_2__.VDomModel());
        /**
         * Create a menu for viewing status and changing options.
         */
        this._handleClick = () => {
            if (this._popup) {
                this._popup.dispose();
            }
            if (this._menu) {
                this._menu.dispose();
            }
            this._menu = new _jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_2__.RankedMenu({
                commands: this._commandRegistry,
                renderer: _jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_2__.MenuSvg.defaultRenderer
            });
            for (const item of this._items) {
                this._menu.addItem(item);
            }
            this._popup = (0,_jupyterlab_statusbar__WEBPACK_IMPORTED_MODULE_0__.showPopup)({
                body: this._menu,
                anchor: this,
                align: 'left'
            });
        };
        this._menu = null;
        this._popup = null;
        this._commandRegistry = options.commandRegistry;
        this._items = [];
        this.addClass('jp-mod-highlighted');
        this.title.caption = 'Open Jupyternaut status menu';
        this.node.addEventListener('click', this._handleClick);
    }
    /**
     * Adds a menu item to the JAI status item.
     */
    addItem(item) {
        this._items.push(item);
    }
    /**
     * Returns whether the status item has any menu items.
     */
    hasItems() {
        return this._items.length !== 0;
    }
    /**
     * Returns the status item as a JSX element.
     */
    render() {
        if (!this.model) {
            return null;
        }
        return react__WEBPACK_IMPORTED_MODULE_1___default().createElement(_icons__WEBPACK_IMPORTED_MODULE_3__.Jupyternaut, { top: '2px', width: '16px', stylesheet: 'statusBar' });
    }
    dispose() {
        this.node.removeEventListener('click', this._handleClick);
        super.dispose();
    }
}


/***/ }),

/***/ "./lib/handler.js":
/*!************************!*\
  !*** ./lib/handler.js ***!
  \************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AiService: () => (/* binding */ AiService),
/* harmony export */   requestAPI: () => (/* binding */ requestAPI)
/* harmony export */ });
/* harmony import */ var _jupyterlab_coreutils__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @jupyterlab/coreutils */ "webpack/sharing/consume/default/@jupyterlab/coreutils");
/* harmony import */ var _jupyterlab_coreutils__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_jupyterlab_coreutils__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _jupyterlab_services__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @jupyterlab/services */ "webpack/sharing/consume/default/@jupyterlab/services");
/* harmony import */ var _jupyterlab_services__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_jupyterlab_services__WEBPACK_IMPORTED_MODULE_1__);


/**
 * Call the API extension
 *
 * @param endPoint Full API REST end point path for the extension
 * @param init Initial values for the request
 * @returns The response body interpreted as JSON
 */
async function requestAPI(endPoint = '', init = {}) {
    // Make request to Jupyter API
    const settings = _jupyterlab_services__WEBPACK_IMPORTED_MODULE_1__.ServerConnection.makeSettings();
    const requestUrl = _jupyterlab_coreutils__WEBPACK_IMPORTED_MODULE_0__.URLExt.join(settings.baseUrl, endPoint);
    let response;
    try {
        response = await _jupyterlab_services__WEBPACK_IMPORTED_MODULE_1__.ServerConnection.makeRequest(requestUrl, init, settings);
    }
    catch (error) {
        throw new _jupyterlab_services__WEBPACK_IMPORTED_MODULE_1__.ServerConnection.NetworkError(error);
    }
    let data = await response.text();
    if (data.length > 0) {
        try {
            data = JSON.parse(data);
        }
        catch (_a) {
            console.log('Not a JSON response body.', response);
        }
    }
    if (!response.ok) {
        throw new _jupyterlab_services__WEBPACK_IMPORTED_MODULE_1__.ServerConnection.ResponseError(response, data.message || data);
    }
    return data;
}
var AiService;
(function (AiService) {
    async function getConfig() {
        return requestAPI('api/jupyternaut/config');
    }
    AiService.getConfig = getConfig;
    async function listLmProviders() {
        return requestAPI('api/jupyternaut/providers');
    }
    AiService.listLmProviders = listLmProviders;
    async function listEmProviders() {
        return requestAPI('api/jupyternaut/providers/embeddings');
    }
    AiService.listEmProviders = listEmProviders;
    async function updateConfig(config) {
        return requestAPI('api/jupyternaut/config', {
            method: 'POST',
            body: JSON.stringify(config)
        });
    }
    AiService.updateConfig = updateConfig;
    async function listSecrets() {
        return requestAPI('api/jupyternaut/secrets/', {
            method: 'GET'
        });
    }
    AiService.listSecrets = listSecrets;
    async function updateSecrets(updatedSecrets) {
        return requestAPI('api/jupyternaut/secrets/', {
            method: 'PUT',
            body: JSON.stringify({
                updated_secrets: updatedSecrets
            })
        });
    }
    AiService.updateSecrets = updateSecrets;
    async function deleteSecret(secretName) {
        return updateSecrets({ [secretName]: null });
    }
    AiService.deleteSecret = deleteSecret;
    async function listChatModels() {
        const response = await requestAPI('api/ai/models/chat/', {
            method: 'GET'
        });
        return response.chat_models;
    }
    AiService.listChatModels = listChatModels;
    async function getChatModel() {
        const response = await requestAPI('api/jupyternaut/config/');
        return response.model_provider_id;
    }
    AiService.getChatModel = getChatModel;
    async function updateChatModel(modelId) {
        return await updateConfig({
            model_provider_id: modelId
        });
    }
    AiService.updateChatModel = updateChatModel;
    async function getCompletionModel() {
        const response = await requestAPI('api/jupyternaut/config/');
        return response.completions_model_provider_id;
    }
    AiService.getCompletionModel = getCompletionModel;
    async function updateCompletionModel(modelId) {
        return await updateConfig({
            completions_model_provider_id: modelId
        });
    }
    AiService.updateCompletionModel = updateCompletionModel;
    async function getModelParameters(modelId, provider) {
        const params = new URLSearchParams();
        if (modelId) {
            params.append('model', modelId);
        }
        if (provider) {
            params.append('provider', provider);
        }
        const endpoint = `model-parameters${params.toString() ? `?${params.toString()}` : ''}`;
        return await requestAPI(`api/jupyternaut/${endpoint}`);
    }
    AiService.getModelParameters = getModelParameters;
    async function saveModelParameters(modelId, parameters) {
        return await requestAPI('api/jupyternaut/model-parameters', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model_id: modelId,
                parameters: parameters
            })
        });
    }
    AiService.saveModelParameters = saveModelParameters;
})(AiService || (AiService = {}));


/***/ }),

/***/ "./lib/icons/icons.js":
/*!****************************!*\
  !*** ./lib/icons/icons.js ***!
  \****************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Jupyternaut: () => (/* binding */ Jupyternaut),
/* harmony export */   chatIcon: () => (/* binding */ chatIcon),
/* harmony export */   jupyternautIcon: () => (/* binding */ jupyternautIcon)
/* harmony export */ });
/* harmony import */ var _jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @jupyterlab/ui-components */ "webpack/sharing/consume/default/@jupyterlab/ui-components");
/* harmony import */ var _jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _style_icons_jupyternaut_svg__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../style/icons/jupyternaut.svg */ "./style/icons/jupyternaut.svg");
/* harmony import */ var _style_icons_chat_svg__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../style/icons/chat.svg */ "./style/icons/chat.svg");



const jupyternautIcon = new _jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_0__.LabIcon({
    name: 'jupyter-ai::jupyternaut',
    svgstr: _style_icons_jupyternaut_svg__WEBPACK_IMPORTED_MODULE_1__
});
const chatIcon = new _jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_0__.LabIcon({
    name: 'jupyter-ai::chat',
    svgstr: _style_icons_chat_svg__WEBPACK_IMPORTED_MODULE_2__
});
// this icon is only used in the status bar.
// to configure the icon shown on agent replies in the chat UI, please specify a
// custom `Persona`.
const Jupyternaut = jupyternautIcon.react;


/***/ }),

/***/ "./lib/index.js":
/*!**********************!*\
  !*** ./lib/index.js ***!
  \**********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   CommandIDs: () => (/* binding */ CommandIDs),
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _jupyter_notebook_application__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @jupyter-notebook/application */ "webpack/sharing/consume/default/@jupyter-notebook/application/@jupyter-notebook/application");
/* harmony import */ var _jupyter_notebook_application__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_jupyter_notebook_application__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _jupyterlab_apputils__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @jupyterlab/apputils */ "webpack/sharing/consume/default/@jupyterlab/apputils");
/* harmony import */ var _jupyterlab_apputils__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_jupyterlab_apputils__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _jupyter_chat__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @jupyter/chat */ "webpack/sharing/consume/default/@jupyter/chat/@jupyter/chat");
/* harmony import */ var _jupyter_chat__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_jupyter_chat__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _jupyterlab_rendermime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @jupyterlab/rendermime */ "webpack/sharing/consume/default/@jupyterlab/rendermime");
/* harmony import */ var _jupyterlab_rendermime__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_jupyterlab_rendermime__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _lumino_widgets__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @lumino/widgets */ "webpack/sharing/consume/default/@lumino/widgets");
/* harmony import */ var _lumino_widgets__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_lumino_widgets__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _components_message_footer_stop_button__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./components/message-footer/stop-button */ "./lib/components/message-footer/stop-button.js");
/* harmony import */ var _widgets_chat_error__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./widgets/chat-error */ "./lib/widgets/chat-error.js");
/* harmony import */ var _widgets_settings_widget__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./widgets/settings-widget */ "./lib/widgets/settings-widget.js");
/* harmony import */ var _status__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./status */ "./lib/status.js");
/* harmony import */ var _tokens__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ./tokens */ "./lib/tokens.js");
/* harmony import */ var _handler__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ./handler */ "./lib/handler.js");






//import { completionPlugin } from './completions';





var CommandIDs;
(function (CommandIDs) {
    /**
     * Command to open the AI settings.
     */
    CommandIDs.openAiSettings = '@jupyter-ai/jupyternaut:open-settings';
})(CommandIDs || (CommandIDs = {}));
/**
 * Initialization data for the @jupyter-ai/jupyternaut extension.
 */
const plugin = {
    id: '@jupyter-ai/jupyternaut:plugin',
    description: 'Package providing the default AI persona, Jupyternaut, in Jupyter AI.',
    autoStart: true,
    activate: (app) => {
        console.log('JupyterLab extension @jupyter-ai/jupyternaut is activated!');
        (0,_handler__WEBPACK_IMPORTED_MODULE_10__.requestAPI)('api/jupyternaut/get-example')
            .then(data => {
            console.log(data);
        })
            .catch(reason => {
            console.error(`The jupyter_ai_jupyternaut server extension appears to be missing.\n${reason}`);
        });
    }
};
const jupyternautSettingsPlugin = {
    id: '@jupyter-ai/jupyternaut:settings',
    autoStart: true,
    requires: [_jupyterlab_rendermime__WEBPACK_IMPORTED_MODULE_3__.IRenderMimeRegistry],
    optional: [
        _jupyterlab_apputils__WEBPACK_IMPORTED_MODULE_1__.ICommandPalette,
        _jupyterlab_apputils__WEBPACK_IMPORTED_MODULE_1__.IThemeManager,
        _tokens__WEBPACK_IMPORTED_MODULE_9__.IJaiCompletionProvider,
        _jupyter_notebook_application__WEBPACK_IMPORTED_MODULE_0__.INotebookShell
    ],
    activate: async (app, rmRegistry, palette, themeManager, completionProvider, notebookShell) => {
        const openInlineCompleterSettings = () => {
            app.commands.execute('settingeditor:open', {
                query: 'Inline Completer'
            });
        };
        // Create a AI settings widget.
        let aiSettings;
        let settingsWidget;
        try {
            settingsWidget = (0,_widgets_settings_widget__WEBPACK_IMPORTED_MODULE_7__.buildAiSettings)(themeManager, rmRegistry, completionProvider, openInlineCompleterSettings);
        }
        catch (e) {
            // TODO: Do better error handling here.
            console.error(e);
            settingsWidget = (0,_widgets_chat_error__WEBPACK_IMPORTED_MODULE_6__.buildErrorWidget)(themeManager);
        }
        // Add a command to open settings widget in main area.
        app.commands.addCommand(CommandIDs.openAiSettings, {
            execute: () => {
                if (!aiSettings || aiSettings.isDisposed) {
                    if (notebookShell) {
                        aiSettings = new _lumino_widgets__WEBPACK_IMPORTED_MODULE_4__.Widget();
                        const layout = new _lumino_widgets__WEBPACK_IMPORTED_MODULE_4__.SingletonLayout();
                        aiSettings.layout = layout;
                        layout.widget = settingsWidget;
                    }
                    else {
                        aiSettings = new _jupyterlab_apputils__WEBPACK_IMPORTED_MODULE_1__.MainAreaWidget({ content: settingsWidget });
                    }
                    aiSettings.id = '@jupyter-ai/jupyternaut:settings';
                    aiSettings.title.label = 'Jupyternaut settings';
                    aiSettings.title.caption = 'Jupyternaut settings';
                    aiSettings.title.closable = true;
                }
                if (!aiSettings.isAttached) {
                    app === null || app === void 0 ? void 0 : app.shell.add(aiSettings, notebookShell ? 'right' : 'main');
                }
                app.shell.activateById(aiSettings.id);
            },
            label: 'Jupyternaut settings'
        });
        if (palette) {
            palette.addItem({
                category: 'jupyter-ai',
                command: CommandIDs.openAiSettings
            });
        }
    }
};
const stopButtonPlugin = {
    id: '@jupyter-ai/jupyternaut:stop-button',
    autoStart: true,
    requires: [_jupyter_chat__WEBPACK_IMPORTED_MODULE_2__.IMessageFooterRegistry],
    activate: (app, registry) => {
        registry.addSection({
            component: _components_message_footer_stop_button__WEBPACK_IMPORTED_MODULE_5__.StopButton,
            position: 'center'
        });
    }
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ([
    plugin,
    jupyternautSettingsPlugin,
    // webComponentsPlugin,
    stopButtonPlugin,
    // completionPlugin,
    _status__WEBPACK_IMPORTED_MODULE_8__.statusItemPlugin
]);


/***/ }),

/***/ "./lib/status.js":
/*!***********************!*\
  !*** ./lib/status.js ***!
  \***********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   statusItemPlugin: () => (/* binding */ statusItemPlugin)
/* harmony export */ });
/* harmony import */ var _tokens__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./tokens */ "./lib/tokens.js");
/* harmony import */ var _jupyterlab_statusbar__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @jupyterlab/statusbar */ "webpack/sharing/consume/default/@jupyterlab/statusbar");
/* harmony import */ var _jupyterlab_statusbar__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_jupyterlab_statusbar__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _components_statusbar_item__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./components/statusbar-item */ "./lib/components/statusbar-item.js");



const statusItemPlugin = {
    id: 'jupyter_ai:status-item',
    description: 'Provides a status item for Jupyter AI.',
    autoStart: true,
    optional: [_jupyterlab_statusbar__WEBPACK_IMPORTED_MODULE_1__.IStatusBar],
    provides: _tokens__WEBPACK_IMPORTED_MODULE_0__.IJaiStatusItem,
    activate: (app, statusBar) => {
        const statusItem = new _components_statusbar_item__WEBPACK_IMPORTED_MODULE_2__.JaiStatusItem({
            commandRegistry: app.commands
        });
        if (statusBar) {
            // Add the status item.
            statusBar.registerStatusItem('jupyter_ai:jupyternaut-status', {
                item: statusItem,
                align: 'right',
                rank: 100,
                isActive: () => {
                    return statusItem.hasItems();
                }
            });
        }
        return statusItem;
    }
};


/***/ }),

/***/ "./lib/theme-provider.js":
/*!*******************************!*\
  !*** ./lib/theme-provider.js ***!
  \*******************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   getJupyterLabTheme: () => (/* binding */ getJupyterLabTheme),
/* harmony export */   pollUntilReady: () => (/* binding */ pollUntilReady)
/* harmony export */ });
/* harmony import */ var _mui_material_styles__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @mui/material/styles */ "./node_modules/@mui/material/styles/createTheme.js");

function getCSSVariable(name) {
    return getComputedStyle(document.body).getPropertyValue(name).trim();
}
async function pollUntilReady() {
    while (!document.body.hasAttribute('data-jp-theme-light')) {
        await new Promise(resolve => setTimeout(resolve, 100)); // Wait 100ms
    }
}
async function getJupyterLabTheme() {
    await pollUntilReady();
    const light = document.body.getAttribute('data-jp-theme-light');
    return (0,_mui_material_styles__WEBPACK_IMPORTED_MODULE_0__["default"])({
        spacing: 4,
        components: {
            MuiButton: {
                defaultProps: {
                    size: 'small'
                }
            },
            MuiFilledInput: {
                defaultProps: {
                    margin: 'dense'
                }
            },
            MuiFormControl: {
                defaultProps: {
                    margin: 'dense',
                    size: 'small'
                }
            },
            MuiFormHelperText: {
                defaultProps: {
                    margin: 'dense'
                }
            },
            MuiIconButton: {
                defaultProps: {
                    size: 'small'
                }
            },
            MuiInputBase: {
                defaultProps: {
                    margin: 'dense',
                    size: 'small'
                }
            },
            MuiInputLabel: {
                defaultProps: {
                    margin: 'dense'
                }
            },
            MuiListItem: {
                defaultProps: {
                    dense: true
                }
            },
            MuiOutlinedInput: {
                defaultProps: {
                    margin: 'dense'
                }
            },
            MuiFab: {
                defaultProps: {
                    size: 'small'
                }
            },
            MuiTable: {
                defaultProps: {
                    size: 'small'
                }
            },
            MuiTextField: {
                defaultProps: {
                    margin: 'dense',
                    size: 'small'
                }
            },
            MuiToolbar: {
                defaultProps: {
                    variant: 'dense'
                }
            }
        },
        palette: {
            background: {
                paper: getCSSVariable('--jp-layout-color1'),
                default: getCSSVariable('--jp-layout-color1')
            },
            mode: light === 'true' ? 'light' : 'dark',
            primary: {
                main: getCSSVariable('--jp-brand-color1'),
                light: getCSSVariable('--jp-brand-color2'),
                dark: getCSSVariable('--jp-brand-color0')
            },
            error: {
                main: getCSSVariable('--jp-error-color1'),
                light: getCSSVariable('--jp-error-color2'),
                dark: getCSSVariable('--jp-error-color0')
            },
            warning: {
                main: getCSSVariable('--jp-warn-color1'),
                light: getCSSVariable('--jp-warn-color2'),
                dark: getCSSVariable('--jp-warn-color0')
            },
            success: {
                main: getCSSVariable('--jp-success-color1'),
                light: getCSSVariable('--jp-success-color2'),
                dark: getCSSVariable('--jp-success-color0')
            },
            text: {
                primary: getCSSVariable('--jp-ui-font-color1'),
                secondary: getCSSVariable('--jp-ui-font-color2'),
                disabled: getCSSVariable('--jp-ui-font-color3')
            }
        },
        shape: {
            borderRadius: 2
        },
        typography: {
            fontFamily: getCSSVariable('--jp-ui-font-family'),
            fontSize: 12,
            htmlFontSize: 16,
            button: {
                textTransform: 'capitalize'
            }
        }
    });
}


/***/ }),

/***/ "./lib/tokens.js":
/*!***********************!*\
  !*** ./lib/tokens.js ***!
  \***********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   IJaiCompletionProvider: () => (/* binding */ IJaiCompletionProvider),
/* harmony export */   IJaiStatusItem: () => (/* binding */ IJaiStatusItem),
/* harmony export */   IJaiTelemetryHandler: () => (/* binding */ IJaiTelemetryHandler)
/* harmony export */ });
/* harmony import */ var _lumino_coreutils__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @lumino/coreutils */ "webpack/sharing/consume/default/@lumino/coreutils");
/* harmony import */ var _lumino_coreutils__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_lumino_coreutils__WEBPACK_IMPORTED_MODULE_0__);

/**
 * The Jupyternaut status token.
 */
const IJaiStatusItem = new _lumino_coreutils__WEBPACK_IMPORTED_MODULE_0__.Token('jupyter_ai:IJupyternautStatus', 'Status indicator displayed in the statusbar');
/**
 * The inline completion provider token.
 */
const IJaiCompletionProvider = new _lumino_coreutils__WEBPACK_IMPORTED_MODULE_0__.Token('jupyter_ai:IJaiCompletionProvider', 'The jupyter-ai inline completion provider API');
/**
 * An optional plugin that handles telemetry events emitted via user
 * interactions, when provided by a separate labextension. Not provided by
 * default.
 */
const IJaiTelemetryHandler = new _lumino_coreutils__WEBPACK_IMPORTED_MODULE_0__.Token('jupyter_ai:telemetry', 'An optional plugin that handles telemetry events emitted via interactions on agent messages, when provided by a separate labextension. Not provided by default.');


/***/ }),

/***/ "./lib/widgets/chat-error.js":
/*!***********************************!*\
  !*** ./lib/widgets/chat-error.js ***!
  \***********************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   buildErrorWidget: () => (/* binding */ buildErrorWidget)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _jupyterlab_apputils__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @jupyterlab/apputils */ "webpack/sharing/consume/default/@jupyterlab/apputils");
/* harmony import */ var _jupyterlab_apputils__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_jupyterlab_apputils__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @mui/material */ "webpack/sharing/consume/default/@mui/material/@mui/material");
/* harmony import */ var _mui_material__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_mui_material__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _icons__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../icons */ "./lib/icons/icons.js");
/* harmony import */ var _components_jl_theme_provider__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../components/jl-theme-provider */ "./lib/components/jl-theme-provider.js");





function buildErrorWidget(themeManager) {
    const ErrorWidget = _jupyterlab_apputils__WEBPACK_IMPORTED_MODULE_1__.ReactWidget.create(react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_jl_theme_provider__WEBPACK_IMPORTED_MODULE_4__.JlThemeProvider, { themeManager: themeManager },
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_2__.Box, { sx: {
                width: '100%',
                height: '100%',
                boxSizing: 'border-box',
                background: 'var(--jp-layout-color0)',
                display: 'flex',
                flexDirection: 'column'
            } },
            react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_2__.Box, { sx: { padding: 4 } },
                react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_mui_material__WEBPACK_IMPORTED_MODULE_2__.Alert, { severity: "error" }, "There seems to be a problem with the Chat backend, please look at the JupyterLab server logs or contact your administrator to correct this problem.")))));
    ErrorWidget.id = 'jupyter-ai::chat';
    ErrorWidget.title.icon = _icons__WEBPACK_IMPORTED_MODULE_3__.chatIcon;
    ErrorWidget.title.caption = 'Jupyter AI Chat'; // TODO: i18n
    return ErrorWidget;
}


/***/ }),

/***/ "./lib/widgets/settings-widget.js":
/*!****************************************!*\
  !*** ./lib/widgets/settings-widget.js ***!
  \****************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   buildAiSettings: () => (/* binding */ buildAiSettings)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "webpack/sharing/consume/default/react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _jupyterlab_apputils__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @jupyterlab/apputils */ "webpack/sharing/consume/default/@jupyterlab/apputils");
/* harmony import */ var _jupyterlab_apputils__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_jupyterlab_apputils__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @jupyterlab/ui-components */ "webpack/sharing/consume/default/@jupyterlab/ui-components");
/* harmony import */ var _jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _components_chat_settings__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../components/chat-settings */ "./lib/components/chat-settings.js");
/* harmony import */ var _components_jl_theme_provider__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../components/jl-theme-provider */ "./lib/components/jl-theme-provider.js");





function buildAiSettings(themeManager, rmRegistry, completionProvider, openInlineCompleterSettings) {
    const SettingsWidget = _jupyterlab_apputils__WEBPACK_IMPORTED_MODULE_1__.ReactWidget.create(react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_jl_theme_provider__WEBPACK_IMPORTED_MODULE_4__.JlThemeProvider, { themeManager: themeManager },
        react__WEBPACK_IMPORTED_MODULE_0___default().createElement(_components_chat_settings__WEBPACK_IMPORTED_MODULE_3__.ChatSettings, { rmRegistry: rmRegistry, completionProvider: completionProvider, openInlineCompleterSettings: openInlineCompleterSettings })));
    SettingsWidget.id = 'jupyter-ai::settings';
    SettingsWidget.title.icon = _jupyterlab_ui_components__WEBPACK_IMPORTED_MODULE_2__.settingsIcon;
    SettingsWidget.title.caption = 'Jupyter AI Settings'; // TODO: i18n
    return SettingsWidget;
}


/***/ }),

/***/ "./style/icons/chat.svg":
/*!******************************!*\
  !*** ./style/icons/chat.svg ***!
  \******************************/
/***/ ((module) => {

module.exports = "<svg xmlns=\"http://www.w3.org/2000/svg\" height=\"24px\" viewBox=\"0 0 24 24\" width=\"24px\">\r\n  <g class=\"jp-icon3\" fill=\"#616161\">\r\n    <path d=\"M0 0h24v24H0V0z\" fill=\"none\"/>\r\n    <path d=\"M15 4v7H5.17L4 12.17V4h11m1-2H3c-.55 0-1 .45-1 1v14l4-4h10c.55 0 1-.45 1-1V3c0-.55-.45-1-1-1zm5 4h-2v9H6v2c0 .55.45 1 1 1h11l4 4V7c0-.55-.45-1-1-1z\"/>\r\n  </g>\r\n</svg>\r\n";

/***/ }),

/***/ "./style/icons/jupyternaut.svg":
/*!*************************************!*\
  !*** ./style/icons/jupyternaut.svg ***!
  \*************************************/
/***/ ((module) => {

module.exports = "<svg viewBox=\"0 0 38 38\" fill=\"none\"\r\n    xmlns=\"http://www.w3.org/2000/svg\">\r\n    <g>\r\n        <circle cx=\"19\" cy=\"19\" r=\"19\" fill=\"#F37726\" />\r\n        <path fill-rule=\"evenodd\" clip-rule=\"evenodd\"\r\n            d=\"M19.9483 6.83653C20.5827 6.6205 21.0391 6.0196 21.0391 5.31212C21.0391 4.42296 20.3183 3.70215 19.4291 3.70215C18.5399 3.70215 17.8191 4.42296 17.8191 5.31212C17.8191 6.01951 18.2753 6.62033 18.9096 6.83644V8.00387H18.3702C12.0844 8.00387 6.97151 13.1171 6.97151 19.4026C6.97151 25.6885 12.0848 30.8013 18.3702 30.8013H19.7682C26.0541 30.8013 31.167 25.6881 31.167 19.4026C31.167 13.1773 26.1511 8.10183 19.9483 8.00527V6.83653ZM18.3702 29H19.7682C25.1351 29 29.4985 24.0213 29.4985 20.6545C29.4985 15.2876 25.1351 10.9242 19.7682 10.9242H18.3702C13.0034 10.9242 8.64 15.2876 8.64 20.6545C8.64 24.0213 13.0034 29 18.3702 29ZM32.8926 23.997C33.6267 23.997 33.6301 23.4847 33.6348 22.7562V22.7562V22.7562V22.7561C33.636 22.5714 33.6373 22.3728 33.6506 22.1651C33.7079 21.3027 33.7245 20.4643 33.7079 19.6759L33.7046 19.5569C33.6673 18.2251 33.661 17.999 32.3999 17.7511L32.252 17.7265L32.2535 17.776C32.2611 18.0225 32.2686 18.269 32.2686 18.515C32.2686 20.3168 31.9974 22.0628 31.4956 23.704C31.3593 24.1499 31.8389 24.5669 32.249 24.3451L32.8926 23.997ZM5.28037 23.997C4.54628 23.997 4.54296 23.4847 4.53822 22.7563C4.53702 22.5715 4.53573 22.3729 4.52241 22.1651C4.46511 21.3027 4.44849 20.4644 4.4651 19.6759L4.46846 19.557C4.50567 18.2251 4.51198 17.9991 5.77316 17.7512L5.921 17.7265L5.91949 17.776L5.91949 17.776C5.91193 18.0225 5.90438 18.269 5.90438 18.515C5.90438 20.3169 6.17557 22.0628 6.67738 23.704C6.81372 24.1499 6.33412 24.5669 5.92398 24.3451L5.28037 23.997ZM19.5225 11.9922C14.8928 11.9922 11.0449 14.9283 10.0641 18.7499C9.93031 19.2711 10.6154 19.4434 10.9411 19.0152C12.324 17.1972 14.0829 16.8622 15.6479 16.5641C17.7622 16.1614 19.5225 15.8262 19.5225 11.9922Z\"\r\n            fill=\"white\" />\r\n    </g>\r\n</svg>\r\n";

/***/ })

}]);
//# sourceMappingURL=lib_index_js.1d66b8ec6d364531dd22.js.map