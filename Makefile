.PHONY: check release-check release

# Plain make only runs local checks.
check:
	bun run typecheck
	bun run build
	bun test

# Run make release-check version=2.0.0 to rehearse without publishing.
export version
release-check release:
	@sh scripts/release.sh "$@" "$$version"
