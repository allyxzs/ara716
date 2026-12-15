.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara716 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara716 demo

grafico:
	./bin/ara716 grafico assets/grafico.svg

serve:
	./bin/ara716 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara716 grafico /tmp/ara716-grafico-check.svg
	diff assets/grafico.svg /tmp/ara716-grafico-check.svg
	./bin/ara716 demo > /dev/null
	./bin/ara716 analisar exemplo/perfil.txt > /dev/null

clean:
	rm -rf node_modules dist
