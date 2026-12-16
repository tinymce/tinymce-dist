/**
 * TinyMCE version 8.12.0 (2026-12-16)
 */

(function () {
    'use strict';

    var global$1 = tinymce.util.Tools.resolve('tinymce.PluginManager');

    const getListCommand = (listName) => listName === 'UL' ? 'InsertUnorderedList' : 'InsertOrderedList';
    const applyListFormat = (editor, listName, styleValue) => {
        const cmd = getListCommand(listName);
        editor.execCommand(cmd, false, styleValue === false ? null : { 'list-style-type': styleValue });
    };
    // Used by the single style controls: removes rather than applies if a list of the same type is selected
    const toggleListFormat = (editor, listName, styleValue) => {
        const cmd = getListCommand(listName);
        if (editor.queryCommandState(cmd) || styleValue === '') {
            editor.execCommand(cmd);
        }
        else {
            applyListFormat(editor, listName, styleValue);
        }
    };

    const register$3 = (editor) => {
        editor.addCommand('ApplyUnorderedListStyle', (ui, value) => {
            applyListFormat(editor, 'UL', value['list-style-type']);
        });
        editor.addCommand('ApplyOrderedListStyle', (ui, value) => {
            applyListFormat(editor, 'OL', value['list-style-type']);
        });
    };

    const option = (name) => (editor) => editor.options.get(name);
    const register$2 = (editor) => {
        const registerOption = editor.options.register;
        registerOption('advlist_number_styles', {
            processor: 'string[]',
            default: 'default,lower-alpha,lower-greek,lower-roman,upper-alpha,upper-roman'.split(','),
            tags: ['lists', 'content']
        });
        registerOption('advlist_bullet_styles', {
            processor: 'string[]',
            default: 'default,disc,circle,square'.split(','),
            tags: ['lists', 'content']
        });
    };
    const getNumberStyles = option('advlist_number_styles');
    const getBulletStyles = option('advlist_bullet_styles');

    var global = tinymce.util.Tools.resolve('tinymce.util.Tools');

    /* eslint-disable @typescript-eslint/no-wrapper-object-types */
    const isNullable = (a) => a === null || a === undefined;
    const isNonNullable = (a) => !isNullable(a);

    const tripleEquals = (a, b) => {
        return a === b;
    };

    /**
     * The `Optional` type represents a value (of any type) that potentially does
     * not exist. Any `Optional<T>` can either be a `Some<T>` (in which case the
     * value does exist) or a `None` (in which case the value does not exist). This
     * module defines a whole lot of FP-inspired utility functions for dealing with
     * `Optional` objects.
     *
     * Comparison with null or undefined:
     * - We don't get fancy null coalescing operators with `Optional`
     * - We do get fancy helper functions with `Optional`
     * - `Optional` support nesting, and allow for the type to still be nullable (or
     * another `Optional`)
     * - There is no option to turn off strict-optional-checks like there is for
     * strict-null-checks
     */
    class Optional {
        tag;
        value;
        // Sneaky optimisation: every instance of Optional.none is identical, so just
        // reuse the same object
        static singletonNone = new Optional(false);
        // The internal representation has a `tag` and a `value`, but both are
        // private: able to be console.logged, but not able to be accessed by code
        constructor(tag, value) {
            this.tag = tag;
            this.value = value;
        }
        // --- Identities ---
        /**
         * Creates a new `Optional<T>` that **does** contain a value.
         */
        static some(value) {
            return new Optional(true, value);
        }
        /**
         * Create a new `Optional<T>` that **does not** contain a value. `T` can be
         * any type because we don't actually have a `T`.
         */
        static none() {
            return Optional.singletonNone;
        }
        /**
         * Perform a transform on an `Optional` type. Regardless of whether this
         * `Optional` contains a value or not, `fold` will return a value of type `U`.
         * If this `Optional` does not contain a value, the `U` will be created by
         * calling `onNone`. If this `Optional` does contain a value, the `U` will be
         * created by calling `onSome`.
         *
         * For the FP enthusiasts in the room, this function:
         * 1. Could be used to implement all of the functions below
         * 2. Forms a catamorphism
         */
        fold(onNone, onSome) {
            if (this.tag) {
                return onSome(this.value);
            }
            else {
                return onNone();
            }
        }
        /**
         * Determine if this `Optional` object contains a value.
         */
        isSome() {
            return this.tag;
        }
        /**
         * Determine if this `Optional` object **does not** contain a value.
         */
        isNone() {
            return !this.tag;
        }
        // --- Functor (name stolen from Haskell / maths) ---
        /**
         * Perform a transform on an `Optional` object, **if** there is a value. If
         * you provide a function to turn a T into a U, this is the function you use
         * to turn an `Optional<T>` into an `Optional<U>`. If this **does** contain
         * a value then the output will also contain a value (that value being the
         * output of `mapper(this.value)`), and if this **does not** contain a value
         * then neither will the output.
         */
        map(mapper) {
            if (this.tag) {
                return Optional.some(mapper(this.value));
            }
            else {
                return Optional.none();
            }
        }
        // --- Monad (name stolen from Haskell / maths) ---
        /**
         * Perform a transform on an `Optional` object, **if** there is a value.
         * Unlike `map`, here the transform itself also returns an `Optional`.
         */
        bind(binder) {
            if (this.tag) {
                return binder(this.value);
            }
            else {
                return Optional.none();
            }
        }
        // --- Traversable (name stolen from Haskell / maths) ---
        /**
         * For a given predicate, this function finds out if there **exists** a value
         * inside this `Optional` object that meets the predicate. In practice, this
         * means that for `Optional`s that do not contain a value it returns false (as
         * no predicate-meeting value exists).
         */
        exists(predicate) {
            return this.tag && predicate(this.value);
        }
        /**
         * For a given predicate, this function finds out if **all** the values inside
         * this `Optional` object meet the predicate. In practice, this means that
         * for `Optional`s that do not contain a value it returns true (as all 0
         * objects do meet the predicate).
         */
        forall(predicate) {
            return !this.tag || predicate(this.value);
        }
        filter(predicate) {
            if (!this.tag || predicate(this.value)) {
                return this;
            }
            else {
                return Optional.none();
            }
        }
        // --- Getters ---
        /**
         * Get the value out of the inside of the `Optional` object, using a default
         * `replacement` value if the provided `Optional` object does not contain a
         * value.
         */
        getOr(replacement) {
            return this.tag ? this.value : replacement;
        }
        /**
         * Get the value out of the inside of the `Optional` object, using a default
         * `replacement` value if the provided `Optional` object does not contain a
         * value.  Unlike `getOr`, in this method the `replacement` object is also
         * `Optional` - meaning that this method will always return an `Optional`.
         */
        or(replacement) {
            return this.tag ? this : replacement;
        }
        /**
         * Get the value out of the inside of the `Optional` object, using a default
         * `replacement` value if the provided `Optional` object does not contain a
         * value. Unlike `getOr`, in this method the `replacement` value is
         * "thunked" - that is to say that you don't pass a value to `getOrThunk`, you
         * pass a function which (if called) will **return** the `value` you want to
         * use.
         */
        getOrThunk(thunk) {
            return this.tag ? this.value : thunk();
        }
        /**
         * Get the value out of the inside of the `Optional` object, using a default
         * `replacement` value if the provided Optional object does not contain a
         * value.
         *
         * Unlike `or`, in this method the `replacement` value is "thunked" - that is
         * to say that you don't pass a value to `orThunk`, you pass a function which
         * (if called) will **return** the `value` you want to use.
         *
         * Unlike `getOrThunk`, in this method the `replacement` value is also
         * `Optional`, meaning that this method will always return an `Optional`.
         */
        orThunk(thunk) {
            return this.tag ? this : thunk();
        }
        /**
         * Get the value out of the inside of the `Optional` object, throwing an
         * exception if the provided `Optional` object does not contain a value.
         *
         * WARNING:
         * You should only be using this function if you know that the `Optional`
         * object **is not** empty (otherwise you're throwing exceptions in production
         * code, which is bad).
         *
         * In tests this is more acceptable.
         *
         * Prefer other methods to this, such as `.each`.
         */
        getOrDie(message) {
            if (!this.tag) {
                throw new Error(message ?? 'Called getOrDie on None');
            }
            else {
                return this.value;
            }
        }
        // --- Interop with null and undefined ---
        /**
         * Creates an `Optional` value from a nullable (or undefined-able) input.
         * Null, or undefined, is converted to `None`, and anything else is converted
         * to `Some`.
         */
        static from(value) {
            return isNonNullable(value) ? Optional.some(value) : Optional.none();
        }
        /**
         * Converts an `Optional` to a nullable type, by getting the value if it
         * exists, or returning `null` if it does not.
         */
        getOrNull() {
            return this.tag ? this.value : null;
        }
        /**
         * Converts an `Optional` to an undefined-able type, by getting the value if
         * it exists, or returning `undefined` if it does not.
         */
        getOrUndefined() {
            return this.value;
        }
        // --- Utilities ---
        /**
         * If the `Optional` contains a value, perform an action on that value.
         * Unlike the rest of the methods on this type, `.each` has side-effects. If
         * you want to transform an `Optional<T>` **into** something, then this is not
         * the method for you. If you want to use an `Optional<T>` to **do**
         * something, then this is the method for you - provided you're okay with not
         * doing anything in the case where the `Optional` doesn't have a value inside
         * it. If you're not sure whether your use-case fits into transforming
         * **into** something or **doing** something, check whether it has a return
         * value. If it does, you should be performing a transform.
         */
        each(worker) {
            if (this.tag) {
                worker(this.value);
            }
        }
        /**
         * Turn the `Optional` object into an array that contains all of the values
         * stored inside the `Optional`. In practice, this means the output will have
         * either 0 or 1 elements.
         */
        toArray() {
            return this.tag ? [this.value] : [];
        }
        /**
         * Turn the `Optional` object into a string for debugging or printing. Not
         * recommended for production code, but good for debugging. Also note that
         * these days an `Optional` object can be logged to the console directly, and
         * its inner value (if it exists) will be visible.
         */
        toString() {
            return this.tag ? `some(${this.value})` : 'none()';
        }
    }

    const nativeIndexOf = Array.prototype.indexOf;
    const rawIndexOf = (ts, t) => nativeIndexOf.call(ts, t);
    const contains = (xs, x) => rawIndexOf(xs, x) > -1;
    const map = (xs, f) => {
        // pre-allocating array size when it's guaranteed to be known
        // http://jsperf.com/push-allocated-vs-dynamic/22
        const len = xs.length;
        const r = new Array(len);
        for (let i = 0; i < len; i++) {
            const x = xs[i];
            r[i] = f(x, i);
        }
        return r;
    };
    const findUntil = (xs, pred, until) => {
        for (let i = 0, len = xs.length; i < len; i++) {
            const x = xs[i];
            if (pred(x, i)) {
                return Optional.some(x);
            }
            else if (until(x, i)) {
                break;
            }
        }
        return Optional.none();
    };

    const hasOwnProperty = Object.hasOwnProperty;
    const get = (obj, key) => {
        return has(obj, key) ? Optional.from(obj[key]) : Optional.none();
    };
    const has = (obj, key) => hasOwnProperty.call(obj, key);

    /**
     * **Is** the value stored inside this Optional object equal to `rhs`?
     */
    const is = (lhs, rhs, comparator = tripleEquals) => lhs.exists((left) => comparator(left, rhs));

    const isCustomList = (list) => /\btox\-/.test(list.className);
    const isChildOfBody = (editor, elm) => {
        return editor.dom.isChildOf(elm, editor.getBody());
    };
    const matchNodeNames = (regex) => (node) => isNonNullable(node) && regex.test(node.nodeName);
    const isListNode = matchNodeNames(/^(OL|UL|DL)$/);
    const isTableCellNode = matchNodeNames(/^(TH|TD)$/);
    const inList = (editor, parents, nodeName) => findUntil(parents, (parent) => isListNode(parent) && !isCustomList(parent), isTableCellNode)
        .exists((list) => list.nodeName === nodeName && isChildOfBody(editor, list));
    const getSelectedStyleType = (editor) => {
        const dom = editor.dom;
        const node = editor.selection.getNode();
        const listElm = dom.getParent(node, 'ol,ul');
        if (isNullable(listElm)) {
            return Optional.none();
        }
        // A `list-style-type` on the item wins over the one on the list, so the item has to be checked
        // first for the toolbar to reflect the correct style
        const listItemElm = dom.getParent(node, 'li', listElm);
        const itemStyleType = Optional.from(listItemElm)
            .bind((listItemElm) => Optional.from(dom.getStyle(listItemElm, 'listStyleType')))
            // `none` marks the items that only wrap a nested list
            .filter((styleType) => styleType !== '' && styleType !== 'none');
        return itemStyleType.orThunk(() => Optional.from(dom.getStyle(listElm, 'listStyleType')));
    };
    // Lists/core/Util.ts - Duplicated in Lists plugin
    const isWithinNonEditable = (editor, element) => element !== null && !editor.dom.isEditable(element);
    const isWithinNonEditableList = (editor, element) => {
        const parentList = editor.dom.getParent(element, 'ol,ul,dl');
        return isWithinNonEditable(editor, parentList) || !editor.selection.isEditable();
    };
    const setNodeChangeHandler = (editor, nodeChangeHandler) => {
        const initialNode = editor.selection.getNode();
        // Set the initial state
        nodeChangeHandler({
            parents: editor.dom.getParents(initialNode),
            element: initialNode
        });
        editor.on('NodeChange', nodeChangeHandler);
        return () => editor.off('NodeChange', nodeChangeHandler);
    };

    // Must be symmetric: each alias is listed in both directions.
    const listStyleTypeAliases = {
        'lower-latin': 'lower-alpha',
        'upper-latin': 'upper-alpha',
        'lower-alpha': 'lower-latin',
        'upper-alpha': 'upper-latin'
    };
    const styleValueToText = (styleValue) => {
        return styleValue.replace(/\-/g, ' ').replace(/\b\w/g, (chr) => {
            return chr.toUpperCase();
        });
    };
    const normalizeStyleValue = (styleValue) => isNullable(styleValue) || styleValue === 'default' ? '' : styleValue;
    const getStyleIconName = (nodeName, styleValue) => {
        const iconStyle = nodeName === "OL" /* ListType.OrderedList */ ? 'num' : 'bull';
        const iconName = styleValue === 'decimal' ? 'default' : styleValue;
        return 'list-' + iconStyle + '-' + iconName;
    };
    // Tells whether the (normalized) style value matches the selected list style. The value also matches when it is an
    // alias of the selected style (e.g. `lower-alpha` for a selected `lower-latin`), unless the configured styles contain
    // the selected style themselves, so that only one item is selected.
    const isStyleSelected = (styles, selectedStyle, value) => value === selectedStyle || (is(get(listStyleTypeAliases, selectedStyle), value) && !contains(styles, selectedStyle));
    // Returns a predicate telling whether the (normalized) style value matches the list style of the selection.
    const makeStyleSelectedPredicate = (editor, styles) => (value) => getSelectedStyleType(editor).exists((selectedStyle) => isStyleSelected(styles, selectedStyle, value));

    const makeSetupHandler = (editor, nodeName) => (api) => {
        const updateButtonState = (editor, parents) => {
            const element = editor.selection.getStart(true);
            api.setActive(inList(editor, parents, nodeName));
            api.setEnabled(!isWithinNonEditableList(editor, element));
        };
        const nodeChangeHandler = (e) => updateButtonState(editor, e.parents);
        return setNodeChangeHandler(editor, nodeChangeHandler);
    };
    const addSplitButton = (editor, id, tooltip, cmd, nodeName, styles) => {
        const isStyleSelected = makeStyleSelectedPredicate(editor, styles);
        editor.ui.registry.addSplitButton(id, {
            tooltip,
            chevronTooltip: tooltip,
            icon: nodeName === "OL" /* ListType.OrderedList */ ? 'ordered-list' : 'unordered-list',
            presets: 'listpreview',
            columns: nodeName === "OL" /* ListType.OrderedList */ ? 3 : 4,
            fetch: (callback) => {
                const items = global.map(styles, (styleValue) => {
                    return {
                        type: 'choiceitem',
                        value: normalizeStyleValue(styleValue),
                        icon: getStyleIconName(nodeName, styleValue),
                        text: styleValueToText(styleValue)
                    };
                });
                callback(items);
            },
            onAction: () => editor.execCommand(cmd),
            onItemAction: (_splitButtonApi, value) => {
                applyListFormat(editor, nodeName, value);
            },
            select: isStyleSelected,
            onSetup: makeSetupHandler(editor, nodeName)
        });
    };
    const addButton = (editor, id, tooltip, nodeName, styleValue) => {
        editor.ui.registry.addToggleButton(id, {
            active: false,
            tooltip,
            icon: nodeName === "OL" /* ListType.OrderedList */ ? 'ordered-list' : 'unordered-list',
            onSetup: makeSetupHandler(editor, nodeName),
            // Need to make sure the button removes rather than applies if a list of the same type is selected
            onAction: () => toggleListFormat(editor, nodeName, styleValue)
        });
    };
    const addControl$1 = (editor, id, tooltip, cmd, nodeName, styles) => {
        if (styles.length > 1) {
            addSplitButton(editor, id, tooltip, cmd, nodeName, styles);
        }
        else {
            addButton(editor, id, tooltip, nodeName, normalizeStyleValue(styles[0]));
        }
    };
    const register$1 = (editor) => {
        addControl$1(editor, 'numlist', 'Numbered list', 'InsertOrderedList', "OL" /* ListType.OrderedList */, getNumberStyles(editor));
        addControl$1(editor, 'bullist', 'Bullet list', 'InsertUnorderedList', "UL" /* ListType.UnorderedList */, getBulletStyles(editor));
    };

    // Same check as the toolbar buttons in Buttons.ts
    const isEnabled = (editor) => !isWithinNonEditableList(editor, editor.selection.getStart(true));
    const isInSelectedList = (editor, nodeName) => inList(editor, editor.dom.getParents(editor.selection.getNode()), nodeName);
    const setupEnabledHandler = (editor) => (api) => setNodeChangeHandler(editor, () => api.setEnabled(isEnabled(editor)));
    const setupToggleHandler = (editor, isActive) => (api) => setNodeChangeHandler(editor, (e) => {
        api.setActive(isActive(e.parents));
        api.setEnabled(isEnabled(editor));
    });
    // A grid of the list styles at their real size, the same as the menu of the toolbar split button in Buttons.ts
    const getSubmenuItems = (editor, nodeName, styles) => {
        const isStyleSelected = makeStyleSelectedPredicate(editor, styles);
        const isActive = (value) => isInSelectedList(editor, nodeName) && isStyleSelected(value);
        const items = map(styles, (styleValue) => ({
            type: 'choiceitem',
            value: normalizeStyleValue(styleValue),
            icon: getStyleIconName(nodeName, styleValue),
            text: styleValueToText(styleValue)
        }));
        return [{
                type: 'fancymenuitem',
                fancytype: 'choicegrid',
                initData: {
                    columns: nodeName === "OL" /* ListType.OrderedList */ ? 3 : 4,
                    items
                },
                select: isActive,
                onAction: ({ value }) => {
                    // Clicking the style of the selected list removes the list, the same as clicking an active toolbar button
                    if (isActive(value)) {
                        editor.execCommand(getListCommand(nodeName));
                    }
                    else {
                        applyListFormat(editor, nodeName, value);
                    }
                }
            }];
    };
    const addControl = (editor, id, text, nodeName, styles) => {
        const icon = nodeName === "OL" /* ListType.OrderedList */ ? 'ordered-list' : 'unordered-list';
        // Mirrors Buttons.ts: a single style (or none) gets a plain toggle instead of a list of styles
        if (styles.length > 1) {
            editor.ui.registry.addNestedMenuItem(id, {
                text,
                icon,
                getSubmenuItems: () => getSubmenuItems(editor, nodeName, styles),
                onSetup: setupEnabledHandler(editor)
            });
        }
        else {
            const styleValue = normalizeStyleValue(styles[0]);
            editor.ui.registry.addToggleMenuItem(id, {
                text,
                icon,
                onAction: () => toggleListFormat(editor, nodeName, styleValue),
                onSetup: setupToggleHandler(editor, (parents) => inList(editor, parents, nodeName))
            });
        }
    };
    const register = (editor) => {
        addControl(editor, 'numlist', 'Numbered list', "OL" /* ListType.OrderedList */, getNumberStyles(editor));
        addControl(editor, 'bullist', 'Bullet list', "UL" /* ListType.UnorderedList */, getBulletStyles(editor));
    };

    const PLUGIN_CODE = 'advlist';
    var Plugin = () => {
        global$1.add(PLUGIN_CODE, (editor) => {
            if (editor.hasPlugin('lists')) {
                register$2(editor);
                register$1(editor);
                register$3(editor);
                register(editor);
            }
            else {
                // eslint-disable-next-line no-console
                console.error('Please use the Lists plugin together with the List Styles plugin.');
            }
            return {
                getMetadata: () => ({ name: 'List Styles', type: 'opensource', slug: PLUGIN_CODE })
            };
        });
    };

    Plugin();
    /** *****
     * DO NOT EXPORT ANYTHING
     *
     * IF YOU DO ROLLUP WILL LEAVE A GLOBAL ON THE PAGE
     *******/

})();
