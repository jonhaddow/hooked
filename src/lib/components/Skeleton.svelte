<!-- A page still loading, after a tap: grey shapes where its heading and patterns will be. -->
<main class="page" aria-busy="true" aria-label="Loading">
	<span class="bone heading"></span>
	{#each { length: 4 }, i (i)}
		<div class="card row">
			<span class="bone thumb"></span>
			<span class="text">
				<span class="bone title"></span>
				<span class="bone line"></span>
			</span>
		</div>
	{/each}
</main>

<style>
	.heading {
		width: 45%;
		height: 34px;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 12px;
	}
	.thumb {
		width: 88px;
		height: 88px;
		border-radius: 12px;
	}
	.text {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.title {
		width: 70%;
		height: 18px;
	}
	.line {
		width: 40%;
		height: 14px;
	}
</style>
