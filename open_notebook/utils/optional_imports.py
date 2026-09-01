import sys
from typing import Any, cast


class OptionalImportDeferrer:
    def __init__(self, module_names: set[str]) -> None:
        self._module_names = module_names
        self._deferred: set[str] = set()

    def defer(self) -> None:
        modules = cast(dict[str, Any], sys.modules)
        for module_name in self._module_names:
            if module_name not in modules:
                modules[module_name] = None
                self._deferred.add(module_name)

    def restore(self) -> None:
        for module_name in self._deferred:
            sys.modules.pop(module_name, None)
        self._deferred.clear()
